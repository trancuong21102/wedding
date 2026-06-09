const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const emailService = require('../services/email.service');

const runReminderJob = () => {
  // Run every day at 08:00 AM
  const cronTime = process.env.REMINDER_CRON_TIME || '0 8 * * *';
  
  cron.schedule(cronTime, async () => {
    console.log('Running reminder cron job...');
    try {
      const today = new Date();
      // Set to start of today
      today.setHours(0, 0, 0, 0);

      // Find events that are pending, reminder enabled, and not sent yet
      const events = await prisma.weddingScheduleEvent.findMany({
        where: {
          status: 'pending',
          reminder_enabled: true,
          reminder_sent: false,
        },
        include: {
          user: true,
        }
      });

      for (const event of events) {
        // Calculate the trigger date: event_date - reminder_before_days
        const eventDate = new Date(event.event_date);
        eventDate.setHours(0, 0, 0, 0);

        const triggerDate = new Date(eventDate);
        triggerDate.setDate(triggerDate.getDate() - event.reminder_before_days);

        // If today is exactly or past the trigger date (but before the event date)
        if (today >= triggerDate && today < eventDate) {
          const recipientEmail = event.reminder_email || event.user.email;
          
          if (!recipientEmail) continue;

          const emailSubject = `Nhắc lịch cưới: ${event.title} diễn ra vào ${event.reminder_before_days === 1 ? 'ngày mai' : 'vài ngày tới'}`;
          
          let emailHtml = `
            <h3>Nhắc lịch cưới</h3>
            <p>Xin chào ${event.user.name},</p>
            <p>Bạn có một sự kiện cưới sắp diễn ra:</p>
            <ul>
              <li><strong>Tên sự kiện:</strong> ${event.title}</li>
              <li><strong>Ngày diễn ra:</strong> ${eventDate.toLocaleDateString('vi-VN')}</li>
              ${event.start_time ? `<li><strong>Thời gian:</strong> ${event.start_time}</li>` : ''}
              ${event.location ? `<li><strong>Địa điểm:</strong> ${event.location}</li>` : ''}
              ${event.description ? `<li><strong>Mô tả:</strong> ${event.description}</li>` : ''}
              ${event.note ? `<li><strong>Ghi chú:</strong> ${event.note}</li>` : ''}
            </ul>
            <p>Đừng quên chuẩn bị trước nhé.</p>
            <hr />
            <p><small>Đây là email nhắc lịch tự động từ Wedding Memories Website.</small></p>
          `;

          const sent = await emailService.sendEmail({
            to: recipientEmail,
            subject: emailSubject,
            html: emailHtml,
          });

          if (sent) {
            await prisma.weddingScheduleEvent.update({
              where: { id: event.id },
              data: {
                reminder_sent: true,
                reminder_sent_at: new Date(),
              }
            });
          }
        }
      }
    } catch (error) {
      console.error('Error in reminder job:', error);
    }
  });

  console.log(`Reminder job scheduled with cron time: ${cronTime}`);
};

module.exports = {
  runReminderJob,
};
