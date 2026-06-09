const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { protect } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

router.use(protect); // All dashboard routes require auth

// Summary
router.get('/summary', dashboardController.getSummary);

// Wedding Setting
router.get('/wedding-setting', dashboardController.getWeddingSetting);
router.put('/wedding-setting', upload.fields([
  { name: 'bride_image', maxCount: 1 },
  { name: 'groom_image', maxCount: 1 }
]), dashboardController.updateWeddingSetting);

// Hero Banners
router.get('/hero-banners', dashboardController.getHeroBanners);
router.post('/hero-banners', upload.single('image'), dashboardController.createHeroBanner);
router.delete('/hero-banners/:id', dashboardController.deleteHeroBanner);

// Love Stories
router.get('/love-stories', dashboardController.getLoveStories);
router.post('/love-stories', upload.single('image'), dashboardController.createLoveStory);
router.put('/love-stories/:id', upload.single('image'), dashboardController.updateLoveStory);
router.delete('/love-stories/:id', dashboardController.deleteLoveStory);

// Wedding Events
router.get('/wedding-events', dashboardController.getWeddingEvents);
router.post('/wedding-events', dashboardController.createWeddingEvent);
router.delete('/wedding-events/:id', dashboardController.deleteWeddingEvent);

// QR Codes
router.get('/qr-codes', dashboardController.getQRCodes);
router.post('/qr-codes', upload.single('image'), dashboardController.createQRCode);
router.delete('/qr-codes/:id', dashboardController.deleteQRCode);

// Albums
router.get('/albums', dashboardController.getAlbums);
router.post('/albums', upload.single('cover_image'), dashboardController.createAlbum);
router.delete('/albums/:id', dashboardController.deleteAlbum);

// RSVPs
router.get('/rsvps', dashboardController.getRSVPs);

// Guest Messages
router.get('/guest-messages', dashboardController.getGuestMessages);
router.patch('/guest-messages/:id/approve', dashboardController.approveGuestMessage);

module.exports = router;
