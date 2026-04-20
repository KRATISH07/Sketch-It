import javax.swing.*;

public class LoginForm {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Login Form");
        frame.setSize(300, 200);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(null);

        JLabel userLabel = new JLabel("USERNAME");
        userLabel.setBounds(20, 20, 100, 25);
        frame.add(userLabel);

        JTextField userText = new JTextField();
        userText.setBounds(120, 20, 150, 25);
        frame.add(userText);

        JLabel passLabel = new JLabel("PASSWORD");
        passLabel.setBounds(20, 60, 100, 25);
        frame.add(passLabel);

        JPasswordField passText = new JPasswordField();
        passText.setBounds(120, 60, 150, 25);
        frame.add(passText);

        JCheckBox showPass = new JCheckBox("Show Password");
        showPass.setBounds(120, 90, 150, 25);
        frame.add(showPass);

        JButton loginButton = new JButton("LOGIN");
        loginButton.setBounds(40, 130, 100, 25);
        frame.add(loginButton);

        JButton resetButton = new JButton("RESET");
        resetButton.setBounds(160, 130, 100, 25);
        frame.add(resetButton);

        showPass.addActionListener(e -> {
            if (showPass.isSelected()) {
                passText.setEchoChar((char) 0);
            } else {
                passText.setEchoChar('•');
            }
        });

        frame.setVisible(true);
    }
}
