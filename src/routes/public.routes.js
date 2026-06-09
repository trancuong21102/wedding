const express = require('express');
const router = express.Router();
const publicController = require('../controllers/public.controller');

router.get('/site/:slug', publicController.getSiteData);
router.post('/site/:slug/rsvps', publicController.submitRSVP);
router.post('/site/:slug/guest-messages', publicController.submitGuestMessage);

module.exports = router;
