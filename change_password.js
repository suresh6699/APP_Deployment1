const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n🔐 Password Hash Generator');
console.log('═══════════════════════════════════════\n');

rl.question('Enter the password you want to hash: ', async (password) => {
  if (!password || password.trim() === '') {
    console.log('❌ Password cannot be empty!');
    rl.close();
    return;
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    console.log('\n✅ Password hashed successfully!\n');
    console.log('═══════════════════════════════════════');
    console.log('📋 Your hashed password:');
    console.log('═══════════════════════════════════════\n');
    console.log(hashedPassword);
    console.log('\n═══════════════════════════════════════');
    console.log('\n📝 Instructions:');
    console.log('1. Copy the hash above');
    console.log('2. Find users.json in the app data folder:');
    console.log('   Windows: C:\\Users\\YourName\\AppData\\Roaming\\finance-app-desktop\\data\\users.json');
    console.log('   Mac: ~/Library/Application Support/finance-app-desktop/data/users.json');
    console.log('   Linux: ~/.config/finance-app-desktop/data/users.json');
    console.log('3. Open users.json in a text editor');
    console.log('4. Replace the "password" field value with the hash above');
    console.log('5. Save the file and restart the app\n');
    
  } catch (error) {
    console.error('❌ Error generating hash:', error);
  }
  
  rl.close();
});
