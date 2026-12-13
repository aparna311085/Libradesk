require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const bookRoutes = require('./routes/bookRoutes');
const studentRoutes = require('./routes/studentRoutes');
const issuedBookRoutes = require('./routes/issuedBookRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Welcome to LibraDesk Backend!');
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.use('/api/books', bookRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/issued-books', issuedBookRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`LibraDesk server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start LibraDesk server:', error.message);
  }
};

startServer();