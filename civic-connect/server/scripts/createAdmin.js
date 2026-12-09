import dotenv from 'dotenv';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

dotenv.config();
const rl = readline.createInterface({ input, output });
try {
  await connectDB();
  const name = (await rl.question('Administrator full name: ')).trim();
  const email = (await rl.question('Administrator email: ')).trim().toLowerCase();
  const password = await rl.question('Administrator password (8+ chars, letter and number): ');
  if (!name || !email || password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error('Please provide a name, valid email and a strong password.');
  }
  const existing = await User.findOne({ email }).select('+password');
  if (existing) {
    if (existing.role !== 'admin') throw new Error('That email is already used by a non-admin account.');
    console.log('An administrator already exists with that email. No changes made.');
  } else {
    await User.create({ name, email, password, role: 'admin', city: 'Patiala' });
    console.log(`Administrator account created for ${email}.`);
  }
} catch (error) {
  console.error('Admin setup failed:', error.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await mongoose.disconnect();
}
