require('dotenv').config();
const app = require('./app');
const prisma = require('./config/prisma');

const PORT = process.env.PORT || 5000;

// Kết nối database và khởi động server
const startServer = async () => {
  try {
    // Authenticate database connection via Prisma
    await prisma.$connect();
    console.log('✅ Connection to the database via Prisma has been established successfully.');

    // Khởi động cron job nhắc lịch cưới
    require('./jobs/reminder.job').runReminderJob();

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    process.exit(1);
  }
};

startServer();

// Đóng kết nối Prisma khi server stop
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
