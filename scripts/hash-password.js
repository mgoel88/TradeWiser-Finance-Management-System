// Simple script to generate password hashes for test users
import crypto from 'crypto';
import { promisify } from 'util';

const { scrypt, randomBytes } = crypto;
const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString('hex')}.${salt}`;
}

async function main() {
  console.log('Admin password:', await hashPassword('Admin@123'));
  console.log('Loan Officer password:', await hashPassword('Officer@123'));
  console.log('Borrower password:', await hashPassword('Borrower@123'));
  console.log('Underwriter password:', await hashPassword('Under@123'));
}

main().catch(console.error);