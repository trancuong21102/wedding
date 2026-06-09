const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleEvent.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect); // All schedule routes require auth

router.get('/', scheduleController.getScheduleEvents);
router.post('/', scheduleController.createScheduleEvent);
router.get('/:id', scheduleController.getScheduleEvent);
router.put('/:id', scheduleController.updateScheduleEvent);
router.delete('/:id', scheduleController.deleteScheduleEvent);

// Actions
router.patch('/:id/done', scheduleController.markDone);
router.patch('/:id/cancel', scheduleController.markCancel);
router.post('/:id/send-test-reminder', scheduleController.sendTestReminder);

module.exports = router;
