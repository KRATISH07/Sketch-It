const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const words = require('./words'); 

const app = express();
const server = http.createServer(app);
const io = new Server(server);


app.use(express.static(path.join(__dirname, 'public')));

// Game state
const players = {};       
let currentWord = '';     
let drawerId = null;      
let drawerQueue = [];     
let roundTimer = null;    

// Serve the main HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

// Handle socket connections
io.on('connection', (socket) => {
  console.log(`🔌 New connection: ${socket.id}`);

                                                    // Event: Player sets a username
  socket.on('setUsername', (name) => {
    players[socket.id] = { name, score: 0 };
    console.log(`✅ ${name} joined as ${socket.id}`);

                                                   // Update all clients with the new player list
    io.emit('playerList', players);

                                                  // Add new player to the drawer rotation queue
    if (!drawerQueue.includes(socket.id)) {
      drawerQueue.push(socket.id);
    }

                                                      // Start the first round if this is the first player
    if (Object.keys(players).length === 1) {
      startNewRound();
    }
  });

                                                      // Event: Broadcast drawing to other clients
  socket.on('drawing', (data) => {
    socket.broadcast.emit('drawing', data);
  });

                                                          // Event: Clear canvas, only drawer is allowed
  socket.on('clearCanvas', () => {
    if (socket.id === drawerId) {
      socket.broadcast.emit('clearCanvas');
    }
  });

                                                              // Event: Handle player guess
  socket.on('guess', (message) => {
    const player = players[socket.id];
    if (!player) return;

                                                             // Broadcast guess to chat
    io.emit('chatMessage', {
      name: player.name,
      message: message
    });

                                                              // Drawer can't guess
    if (socket.id === drawerId) return;

                                                            // Check if guess is correct
    if (message.toLowerCase() === currentWord.toLowerCase()) {
      player.score += 10;

                                                               // Announce correct guess
      io.emit('chatMessage', {
        name: 'System',
        message: `${player.name} guessed the word correctly! 🎉`,
        system: true
      });

                                                            // Update scores and start new round
      io.emit('playerList', players);
      startNewRound();
    }
  });

                                                              // Event: End game manually
  socket.on('endGame', () => {
    console.log('🛑 Game ended manually.');
    clearInterval(roundTimer);

                                                                    // Prepare final scores
    const finalScores = {};
    for (const [id, player] of Object.entries(players)) {
      finalScores[id] = {
        name: player.name,
        score: player.score,
      };
    }

                                                            // Notify clients that the game has ended
    io.emit('gameEnded', finalScores);
  });

                                                                // Event: Handle player disconnect
  socket.on('disconnect', () => {
    console.log(`❌ Disconnected: ${socket.id}`);
    delete players[socket.id];
    io.emit('playerList', players);
  });
});

                                                                          // Function: Start a new round
function startNewRound() {
  clearInterval(roundTimer);                                        // Clear previous round timer

  const playerIds = Object.keys(players);
  if (playerIds.length === 0) return;

                                                                   // Ensure drawerQueue only has valid players
  drawerQueue = drawerQueue.filter(id => playerIds.includes(id));
  const missing = playerIds.filter(id => !drawerQueue.includes(id));
  drawerQueue.push(...missing);

  if (drawerQueue.length === 0) {
    drawerQueue = [...playerIds];
  }

                                                                            // Select next drawer
  drawerId = drawerQueue.shift();
  drawerQueue.push(drawerId);

  currentWord = words[Math.floor(Math.random() * words.length)];
  const drawer = players[drawerId];

                                                                      // Notify all clients of new round
  io.emit('newRound', {
    drawer: drawerId,
    name: drawer.name,
    wordLength: currentWord.length,
  });

                                                                          // Send word to the drawer privately
  io.to(drawerId).emit('yourWord', currentWord);

                                                                            // Start round timer
  let timeLeft = 60;
  roundTimer = setInterval(() => {
    io.emit('timer', timeLeft);
    timeLeft--;

                                                                             // Time's up
    if (timeLeft < 0) {
      clearInterval(roundTimer);
      io.emit('roundOver', currentWord);
      setTimeout(startNewRound, 3000); // Short delay before next round
    }
  }, 1000);

  console.log('🎨 Drawer Queue:', drawerQueue);
  console.log('🧑‍🎨 Current Drawer:', drawerId, players[drawerId]?.name);
}

// Start the server
server.listen(3000, () => {
  console.log('🚀 Server running at http://localhost:3000');
});
