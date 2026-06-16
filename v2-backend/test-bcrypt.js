const bcrypt = require('bcrypt');
const hashPHP = '$2y$10$unaNTlzb2CTwI2FMW7EtTu2uMF73Y7Z1DQTsjw9lXqvrjPdudMfpi'; // Password is likely 'password' or something
const plain = 'admin'; // Testing common passwords

async function test() {
  try {
    const res = await bcrypt.compare(plain, hashPHP);
    console.log('Result for "admin":', res);
    
    const hashPHP2 = hashPHP.replace('$2y$', '$2b$');
    const res2 = await bcrypt.compare(plain, hashPHP2);
    console.log('Result with $2b$ for "admin":', res2);
  } catch (err) {
    console.error(err);
  }
}
test();
