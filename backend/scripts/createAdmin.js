import { pool } from '../config/db.js';
import { hashPassword } from '../server.js';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function createAdmin() {
  try {
    // Get admin details from user input
    const name = await askQuestion('Enter admin name: ');
    const email = await askQuestion('Enter admin email: ');
    const password = await askQuestion('Enter admin password: ', true);
    
    // Hash the password
    const hashedPassword = await hashPassword(password);
    
    // Check if user already exists
    const [existing] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (existing.length > 0) {
      // Update existing user to admin
      await pool.query(
        "UPDATE users SET name = ?, password = ?, role = 'admin' WHERE email = ?",
        [name, hashedPassword, email]
      );
      console.log(`\n✅ Updated existing user ${email} to admin role`);
    } else {
      // Create new admin user
      await pool.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, hashedPassword, 'admin']
      );
      console.log(`\n✅ Created new admin user: ${email}`);
    }
    
    console.log('Admin user setup completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Error creating admin user:', error.message);
    process.exit(1);
  } finally {
    rl.close();
    process.exit(0);
  }
}

// Helper function to ask questions with hidden password input
function askQuestion(question, isPassword = false) {
  return new Promise((resolve) => {
    if (isPassword) {
      const stdin = process.openStdin();
      process.stdin.on('data', char => {
        char = char + '';
        switch (char) {
          case '\n':
          case '\r':
          case '\u0004':
            process.stdin.pause();
            break;
          default:
            process.stdout.clearLine();
            readline.cursorTo(process.stdout, 0);
            process.stdout.write(question + Array(rl.line.length + 1).join('*'));
            break;
        }
      });
    }
    
    rl.question(question, (answer) => {
      if (!answer.trim()) {
        console.log('This field is required!');
        return askQuestion(question, isPassword).then(resolve);
      }
      resolve(answer.trim());
    });
  });
}

// Add missing readline.cursorTo for password masking
readline.cursorTo = function(stream, x, y) {
  if (stream.isTTY) {
    stream.cursorTo(x, y);
  }
};

// Start the process
console.log('🐾 Admin User Setup 🐾');
console.log('====================\n');
createAdmin();
