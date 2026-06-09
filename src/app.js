require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Khởi tạo app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (hình ảnh upload)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes (sẽ import sau)
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const placeRoutes = require('./routes/place.routes');
const imageRoutes = require('./routes/image.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const scheduleEventRoutes = require('./routes/scheduleEvent.routes');
const publicRoutes = require('./routes/public.routes');
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/places', placeRoutes);
app.use('/api', imageRoutes); // route này sẽ handle /api/places/:placeId/images

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/dashboard/schedule-events', scheduleEventRoutes);
app.use('/api/public', publicRoutes);
// Error handling middleware
const errorMiddleware = require('./middlewares/error.middleware');
app.use(errorMiddleware);

// Handle 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found"
  });
});

module.exports = app;
