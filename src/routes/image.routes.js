const express = require('express');
const router = express.Router();
const { 
  getPlaceImages, 
  uploadImages, 
  updateImageInfo, 
  deleteImage, 
  deleteAllImages 
} = require('../controllers/image.controller');
const { protect } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

// Các route có prefix /api/places/:placeId/images
router.get('/places/:placeId/images', getPlaceImages);
router.post('/places/:placeId/images', protect, upload.array('images', 10), uploadImages); // Cho phép tối đa 10 ảnh mỗi lần upload
router.delete('/places/:placeId/images', protect, deleteAllImages);

// Các route có prefix /api/place-images/:imageId
router.put('/place-images/:imageId', protect, updateImageInfo);
router.delete('/place-images/:imageId', protect, deleteImage);

module.exports = router;
