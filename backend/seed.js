import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Customer from './models/Customer.js';
import Hub from './models/Hub.js';

await mongoose.connect(process.env.MONGO_URI);

await Hub.deleteMany({});
await Hub.insertMany([
  { name: 'Changa Central Hub', city: 'Changa', pincode: '388421', isOperational: true },
  { name: 'Ahmedabad West Hub', city: 'Ahmedabad', pincode: '380015', isOperational: true },
  { name: 'Surat Regional Hub', city: 'Surat', pincode: '395007', isOperational: false },
]);

await Customer.deleteMany({ email: { $in: ['agent@swiftparcel.local', 'customer@swiftparcel.local'] } });
await Customer.create([
  { name: 'Swift Agent', email: 'agent@swiftparcel.local', password: await bcrypt.hash('agent123', 10), phone: '9876543210', role: 'agent' },
  { name: 'Demo Customer', email: 'customer@swiftparcel.local', password: await bcrypt.hash('customer123', 10), phone: '9876543211', role: 'customer' },
]);

console.log('Seeded 3 hubs and 2 demo accounts');
await mongoose.disconnect();
