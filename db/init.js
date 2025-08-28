const sequelize = require('../config/database');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const fs = require('fs');
const path = require('path');

// Ensure database directory exists
const dbDir = path.join(__dirname, '../database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

async function initializeDatabase() {
  try {
    // Sync all models with database
    await sequelize.sync({ force: true }); // Be careful with force: true in production!
    console.log('Database synchronized successfully');

    // Create test data
    const testFarmer = await User.create({
      username: 'testfarmer',
      email: 'farmer@test.com',
      password: 'password123',
      role: 'farmer',
      fullName: 'Test Farmer',
      phone: '1234567890',
      address: '123 Farm Road',
      state: 'Karnataka',
      district: 'Bangalore',
      isVerified: true
    });

    const testConsumer = await User.create({
      username: 'testconsumer',
      email: 'consumer@test.com',
      password: 'password123',
      role: 'consumer',
      fullName: 'Test Consumer',
      phone: '9876543210',
      address: '456 Consumer Street',
      state: 'Karnataka',
      district: 'Bangalore',
      isVerified: true
    });

    const testLogistics = await User.create({
      username: 'testlogistics',
      email: 'logistics@test.com',
      password: 'password123',
      role: 'logistics',
      fullName: 'Test Logistics',
      phone: '5555555555',
      address: '789 Logistics Avenue',
      state: 'Karnataka',
      district: 'Bangalore',
      isVerified: true
    });

    console.log('Test data created successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

initializeDatabase(); 