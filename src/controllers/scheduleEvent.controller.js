const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const emailService = require('../services/email.service');

exports.getScheduleEvents = async (req, res) => {
  try {
    const { month, year, status, event_type } = req.query;
    
    let whereClause = { user_id: req.user.id };
    if (status) whereClause.status = status;
    if (event_type) whereClause.event_type = event_type;

    // Filter by month/year if provided
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      whereClause.event_date = {
        gte: startDate,
        lt: endDate
      };
    }

    const events = await prisma.weddingScheduleEvent.findMany({
      where: whereClause,
      orderBy: { event_date: 'asc' }
    });

    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getScheduleEvent = async (req, res) => {
  try {
    const event = await prisma.weddingScheduleEvent.findFirst({
      where: { id: parseInt(req.params.id), user_id: req.user.id }
    });
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createScheduleEvent = async (req, res) => {
  try {
    const {
      title, description, event_date, start_time, end_time, location,
      event_type, priority, reminder_enabled, reminder_before_days, reminder_email, note
    } = req.body;

    if (!title || !event_date) {
      return res.status(400).json({ success: false, message: "Title and event_date are required" });
    }

    const finalReminderEmail = (reminder_enabled && !reminder_email) ? req.user.email : reminder_email;

    const event = await prisma.weddingScheduleEvent.create({
      data: {
        user_id: req.user.id,
        title, description, event_date: new Date(event_date),
        start_time, end_time, location, event_type, priority,
        reminder_enabled: reminder_enabled || true,
        reminder_before_days: reminder_before_days || 1,
        reminder_email: finalReminderEmail,
        note
      }
    });

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateScheduleEvent = async (req, res) => {
  try {
    const event = await prisma.weddingScheduleEvent.findFirst({
      where: { id: parseInt(req.params.id), user_id: req.user.id }
    });
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    const updated = await prisma.weddingScheduleEvent.update({
      where: { id: event.id },
      data: req.body // WARNING: In production, sanitize this input properly
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteScheduleEvent = async (req, res) => {
  try {
    const event = await prisma.weddingScheduleEvent.findFirst({
      where: { id: parseInt(req.params.id), user_id: req.user.id }
    });
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    await prisma.weddingScheduleEvent.delete({ where: { id: event.id } });
    res.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.markDone = async (req, res) => {
  try {
    const event = await prisma.weddingScheduleEvent.findFirst({
      where: { id: parseInt(req.params.id), user_id: req.user.id }
    });
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    const updated = await prisma.weddingScheduleEvent.update({
      where: { id: event.id },
      data: { status: 'done' }
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.markCancel = async (req, res) => {
  try {
    const event = await prisma.weddingScheduleEvent.findFirst({
      where: { id: parseInt(req.params.id), user_id: req.user.id }
    });
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    const updated = await prisma.weddingScheduleEvent.update({
      where: { id: event.id },
      data: { status: 'cancelled' }
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.sendTestReminder = async (req, res) => {
  try {
    const event = await prisma.weddingScheduleEvent.findFirst({
      where: { id: parseInt(req.params.id), user_id: req.user.id },
      include: { user: true }
    });
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    const recipientEmail = event.reminder_email || event.user.email;
    if (!recipientEmail) return res.status(400).json({ success: false, message: "No email address found" });

    const emailHtml = `
      <h3>[TEST] Nhắc lịch cưới</h3>
      <p>Xin chào ${event.user.name},</p>
      <p>Đây là email test tính năng nhắc lịch cho sự kiện: <strong>${event.title}</strong></p>
      <hr />
      <p><small>Wedding Memories Website</small></p>
    `;

    const sent = await emailService.sendEmail({
      to: recipientEmail,
      subject: `[TEST] Nhắc lịch: ${event.title}`,
      html: emailHtml,
    });

    if (sent) {
      res.json({ success: true, message: "Test email sent successfully to " + recipientEmail });
    } else {
      res.status(500).json({ success: false, message: "Failed to send email" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
