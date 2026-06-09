const prisma = require('../config/prisma');
const deleteFile = require('../utils/deleteFile');

exports.getPlaceImages = async (req, res, next) => {
  try {
    const placeId = parseInt(req.params.placeId);
    
    // Check nếu place tồn tại
    const place = await prisma.travelPlace.findUnique({ where: { id: placeId } });
    if (!place) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy địa điểm' });
    }

    const images = await prisma.placeImage.findMany({
      where: { place_id: placeId },
      orderBy: [
        { sort_order: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    res.status(200).json({
      success: true,
      message: 'Thành công',
      data: images
    });
  } catch (error) {
    next(error);
  }
};

exports.uploadImages = async (req, res, next) => {
  try {
    const placeId = parseInt(req.params.placeId);

    const place = await prisma.travelPlace.findUnique({ where: { id: placeId } });
    if (!place) {
      // Xóa các file đã upload nếu không tìm thấy place
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => deleteFile(`/uploads/places/${file.filename}`));
      }
      return res.status(404).json({ success: false, message: 'Không tìm thấy địa điểm' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Vui lòng upload ít nhất 1 file ảnh' });
    }

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const imageRecords = req.files.map((file, index) => ({
      place_id: placeId,
      image_url: `${baseUrl}/uploads/places/${file.filename}`,
      sort_order: index
    }));

    // Prisma bulk create
    await prisma.placeImage.createMany({
      data: imageRecords
    });

    // Fetch again to return the created records
    const newImages = await prisma.placeImage.findMany({
      where: { 
        place_id: placeId,
        image_url: { in: imageRecords.map(r => r.image_url) }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Upload danh sách ảnh thành công',
      data: newImages
    });
  } catch (error) {
    next(error);
  }
};

exports.updateImageInfo = async (req, res, next) => {
  try {
    const imageId = parseInt(req.params.imageId);
    const { title, description, sort_order } = req.body;

    const image = await prisma.placeImage.findUnique({ where: { id: imageId } });
    if (!image) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy ảnh' });
    }

    const updatedImage = await prisma.placeImage.update({
      where: { id: imageId },
      data: {
        title: title !== undefined ? title : undefined,
        description: description !== undefined ? description : undefined,
        sort_order: sort_order !== undefined ? sort_order : undefined
      }
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật thông tin ảnh thành công',
      data: updatedImage
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteImage = async (req, res, next) => {
  try {
    const imageId = parseInt(req.params.imageId);

    const image = await prisma.placeImage.findUnique({ where: { id: imageId } });
    if (!image) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy ảnh' });
    }

    // Xóa file vật lý
    deleteFile(image.image_url);

    // Xóa record database
    await prisma.placeImage.delete({ where: { id: imageId } });

    res.status(200).json({
      success: true,
      message: 'Xóa ảnh thành công'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteAllImages = async (req, res, next) => {
  try {
    const placeId = parseInt(req.params.placeId);

    const place = await prisma.travelPlace.findUnique({
      where: { id: placeId },
      include: { images: true }
    });

    if (!place) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy địa điểm' });
    }

    // Xóa các file vật lý
    if (place.images && place.images.length > 0) {
      place.images.forEach(img => {
        deleteFile(img.image_url);
      });
    }

    // Xóa các record db
    await prisma.placeImage.deleteMany({ where: { place_id: placeId } });

    res.status(200).json({
      success: true,
      message: 'Xóa toàn bộ ảnh của địa điểm thành công'
    });
  } catch (error) {
    next(error);
  }
};
