const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const fileManager = require('./services/fileManager');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Import routes
const authRoutes = require('./routes/auth');
const lineRoutes = require('./routes/lines');
const customerRoutes = require('./routes/customers');
const transactionRoutes = require('./routes/transactions');
const collectionRoutes = require('./routes/collections');
const accountRoutes = require('./routes/accounts');
const dayRoutes = require('./routes/days');
const pdfRoutes = require('./routes/pdf');

// ✅ Auto-create admin user if users.json is missing or empty
async function initializeAdminUser() {
  try {
    let users = fileManager.readJSON('users.json');
    
    if (!users || users.length === 0) {
      console.log('👤 No users found. Creating default admin user...');
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      users = [{
        id: Date.now().toString(),
        username: 'admin',
        password: hashedPassword,
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'Super Admin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }];
      
      fileManager.writeJSON('users.json', users);
      console.log('✅ Admin user created successfully');
      console.log('   Username: admin');
      console.log('   Password: admin123\n');
    } else {
      console.log('✅ Users file found with', users.length, 'user(s)');
    }
  } catch (error) {
    console.error('❌ Error initializing admin user:', error);
  }
}

// Initialize admin user before starting server
initializeAdminUser().then(() => {
  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/lines', lineRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/transactions', transactionRoutes);
  app.use('/api/collections', collectionRoutes);
  app.use('/api/accounts', accountRoutes);
  app.use('/api/days', dayRoutes);
  app.use('/api/pdf', pdfRoutes);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Finance API is running' });
  });

  // Error handling middleware
  const errorHandler = require('./middleware/errorHandler');
  app.use(errorHandler);

  // Start server
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  });
});

module.exports = app;
