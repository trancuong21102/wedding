const express = require('express');
const router = express.Router();
const { 
  getPlaces, 
  getPlaceById, 
  createPlace, 
  updatePlace, 
  deletePlace, 
  uploadCoverImage 
} = require('../controllers/place.controller');
const { protect } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

router.get('/', getPlaces);
router.get('/:id', getPlaceById);

router.post('/', protect, createPlace);
router.put('/:id', protect, updatePlace);
router.delete('/:id', protect, deletePlace);

router.post('/:id/cover', protect, upload.single('cover_image'), uploadCoverImage);

module.exports = router;
