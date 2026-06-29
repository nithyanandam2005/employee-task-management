const dotenv = require('dotenv');
// Load env vars immediately at startup
dotenv.config();

const express = require('express');
const cors = require('cors');
const { sequelize, connectDB } = require('./config/db');
const User = require('./models/User');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Seed Predefined Admin Account
const seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin@123';

    // Sequelize syntax
    let admin = await User.findOne({ where: { role: 'admin' } });

    if (!admin) {
      console.log('No admin found. Seeding predefined admin account...');
      await User.create({
        employeeId: 'ADM0001',
        fullName: 'System Administrator',
        email: adminEmail,
        password: adminPassword,
        phoneNumber: '1234567890',
        address: 'HQ Administrative Block',
        role: 'admin',
      });
      console.log('Predefined admin seeded successfully:');
      console.log(`Email: ${adminEmail}`);
    } else {
      // Check if credentials changed in .env and update them in database
      let needsUpdate = false;
      if (admin.email.toLowerCase() !== adminEmail.toLowerCase()) {
        admin.email = adminEmail;
        needsUpdate = true;
      }
      
      const isMatch = await admin.matchPassword(adminPassword);
      if (!isMatch) {
        admin.password = adminPassword; // User model pre-save hook will hash it
        needsUpdate = true;
      }

      if (needsUpdate) {
        await admin.save();
        console.log('Admin credentials updated from environment variables:');
        console.log(`Email: ${adminEmail}`);
      } else {
        console.log('Admin account already exists and is up to date.');
      }
    }
  } catch (error) {
    console.error(`Error seeding/syncing admin: ${error.message}`);
  }
};

// Database connection and synchronization
const initDatabase = async () => {
  // Connect and verify MySQL schema
  await connectDB();

  // Sync Sequelize Models
  try {
    await sequelize.sync(); // Auto-create tables in MySQL
    console.log('MySQL Database synchronized successfully.');
    
    // Seed/sync Admin account
    await seedAdmin();
  } catch (error) {
    console.error(`Database synchronization failed: ${error.message}`);
  }
};

initDatabase();

// Routes
const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/admin', adminRoutes);

// Base route
app.get('/', (req, res) => {
  res.send('Employee Task Management API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
