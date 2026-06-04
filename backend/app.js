const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const { errorResponse } = require('./utils/response');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Lightweight endpoint for Postman/frontend connectivity checks.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Store Rating API is running',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);

// Keep unknown routes and unexpected errors in the same JSON response format.
app.use((req, res) => errorResponse(res, 404, 'Route not found'));

app.use((err, req, res, next) => {
  console.error(err);
  return errorResponse(res, 500, 'Internal server error');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
