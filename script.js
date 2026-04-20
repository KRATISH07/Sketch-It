const socket = io();

let isDrawer = false;

function setupCanvas() {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  let drawing = false;

  canvas.addEventListener('mousedown', () => drawing = true);
  canvas.addEventListener('mouseup', () => {
    drawing = false;
    ctx.beginPath();
  });
  canvas.addEventListener('mousemove', draw);

  function draw(e) {
    if (!drawing || !isDrawer) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);

    socket.emit('drawing', { x, y });
  }

  socket.on('drawing', (data) => {
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineTo(data.x, data.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(data.x, data.y);
  });

  window.clearCanvas = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
}

const name = localStorage.getItem('playerName') || 'Guest';
socket.emit('setUsername', name);

document.getElementById('playerNameDisplay').textContent = name;

setupCanvas();

// Chat input
document.getElementById('guessInput').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    const text = this.value.trim();
    if (text) {
      socket.emit('guess', text);
      this.value = '';
    }
  }
});

socket.on('yourWord', (word) => {
  document.getElementById('roundInfo').textContent = `Your word: ${word}`;
});

socket.on('newRound', (data) => {
  isDrawer = data.drawer === socket.id;

  document.getElementById('roundInfo').textContent =
    isDrawer
      ? `You're drawing!`
      : `${data.name} is drawing a word with ${data.wordLength} letters`;

  document.getElementById('guessInput').disabled = isDrawer;

  clearCanvas();
});

socket.on('timer', (t) => {
  document.getElementById('timer').textContent = `⏱️ Time: ${t}s`;
});

socket.on('playerList', (players) => {
  const ul = document.getElementById('playerList');
  ul.innerHTML = '';
  Object.entries(players).forEach(([id, player]) => {
    const li = document.createElement('li');
    li.textContent = `${player.name} - ${player.score} pts`;
    ul.appendChild(li);
  });
});

socket.on('chatMessage', (data) => {
  const div = document.getElementById('chatLog');
  const msg = document.createElement('p');
  msg.innerHTML = `<strong>${data.name}:</strong> ${data.message}`;
  div.appendChild(msg);
  div.scrollTop = div.scrollHeight;
});

socket.on('correctGuess', (data) => {
  alert(`${data.name} guessed it right! The word was "${data.word}"`);
});

socket.on('roundOver', (word) => {
  alert(`Time's up! The word was "${word}"`);
});
