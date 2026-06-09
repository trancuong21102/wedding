const prisma = require('../config/prisma');
const slugify = require('../utils/slugify');
const deleteFile = require('../utils/deleteFile');

exports.getPlaces = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, province } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);
    
    const whereClause = {};

    if (search) {
      whereClause.name = { contains: search };
    }
    if (province) {
      whereClause.province = { contains: province };
    }

    const [count, places] = await Promise.all([
      prisma.travelPlace.count({ where: whereClause }),
      prisma.travelPlace.findMany({
        where: whereClause,
        skip,
        take,
        orderBy: { createdAt: 'desc' }
      })
    ]);

    res.status(200).json({
      success: true,
      message: 'Thành công',
      data: {
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / take),
        places
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getPlaceById = async (req, res, next) => {
  try {
    const place = await prisma.travelPlace.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { images: { orderBy: { sort_order: 'asc' } } }
    });

    if (!place) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy địa điểm' });
    }

    res.status(200).json({
      success: true,
      message: 'Thành công',
      data: place
    });
  } catch (error) {
    next(error);
  }
};

exports.createPlace = async (req, res, next) => {
  try {
    const { name, province, district, address, description, content, status } = req.body;

    if (!name || !province) {
      return res.status(400).json({ success: false, message: 'Tên địa điểm và tỉnh/thành phố là bắt buộc' });
    }

    // Tạo slug từ tên
    let slug = slugify(name);
    // Kiểm tra slug trùng lặp
    const existingPlace = await prisma.travelPlace.findUnique({ where: { slug } });
    if (existingPlace) {
      slug = `${slug}-${Date.now()}`;
    }

    const newPlace = await prisma.travelPlace.create({
      data: {
        name,
        slug,
        province,
        district,
        address,
        description,
        content,
        status: status || 'active',
        created_by: req.user.id
      }
    });

    res.status(201).json({
      success: true,
      message: 'Thêm địa điểm thành công',
      data: newPlace
    });
  } catch (error) {
    next(error);
  }
};

exports.updatePlace = async (req, res, next) => {
  try {
    const placeId = parseInt(req.params.id);
    const place = await prisma.travelPlace.findUnique({ where: { id: placeId } });

    if (!place) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy địa điểm' });
    }

    const { name, province, district, address, description, content, status } = req.body;

    // Nếu cập nhật tên thì cập nhật lại slug
    let slug = place.slug;
    if (name && name !== place.name) {
      slug = slugify(name);
      const existingPlace = await prisma.travelPlace.findFirst({
        where: { slug, id: { not: placeId } }
      });
      if (existingPlace) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    const updatedPlace = await prisma.travelPlace.update({
      where: { id: placeId },
      data: {
        name: name !== undefined ? name : undefined,
        slug,
        province: province !== undefined ? province : undefined,
        district: district !== undefined ? district : undefined,
        address: address !== undefined ? address : undefined,
        description: description !== undefined ? description : undefined,
        content: content !== undefined ? content : undefined,
        status: status !== undefined ? status : undefined
      }
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật địa điểm thành công',
      data: updatedPlace
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePlace = async (req, res, next) => {
  try {
    const placeId = parseInt(req.params.id);
    const place = await prisma.travelPlace.findUnique({
      where: { id: placeId },
      include: { images: true }
    });

    if (!place) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy địa điểm' });
    }

    // Xóa file ảnh đại diện vật lý nếu có
    if (place.cover_image) {
      deleteFile(place.cover_image);
    }

    // Xóa tất cả file ảnh trong album vật lý
    if (place.images && place.images.length > 0) {
      place.images.forEach(img => {
        deleteFile(img.image_url);
      });
    }

    // Xóa record trong DB. Do Prisma schema thiết lập onDelete: Cascade cho PlaceImage
    // Nên khi xóa TravelPlace, các record trong bảng place_images sẽ tự bị xóa
    await prisma.travelPlace.delete({
      where: { id: placeId }
    });

    res.status(200).json({
      success: true,
      message: 'Xóa địa điểm thành công'
    });
  } catch (error) {
    next(error);
  }
};

exports.uploadCoverImage = async (req, res, next) => {
  try {
    const placeId = parseInt(req.params.id);
    const place = await prisma.travelPlace.findUnique({ where: { id: placeId } });

    if (!place) {
      // Nếu không thấy place thì xóa luôn ảnh vừa upload lên để tránh rác server
      if (req.file) {
        deleteFile(`/uploads/places/${req.file.filename}`);
      }
      return res.status(404).json({ success: false, message: 'Không tìm thấy địa điểm' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Vui lòng upload một file ảnh' });
    }

    // Xóa ảnh cũ nếu có
    if (place.cover_image) {
      deleteFile(place.cover_image);
    }

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const imageUrl = `${baseUrl}/uploads/places/${req.file.filename}`;

    const updatedPlace = await prisma.travelPlace.update({
      where: { id: placeId },
      data: { cover_image: imageUrl }
    });

    res.status(200).json({
      success: true,
      message: 'Upload ảnh đại diện thành công',
      data: updatedPlace
    });
  } catch (error) {
    next(error);
  }
};
