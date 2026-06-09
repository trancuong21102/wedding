const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// --- WEDDING SETTING ---
exports.getWeddingSetting = async (req, res) => {
  try {
    const setting = await prisma.weddingSetting.findUnique({
      where: { user_id: req.user.id }
    });
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { wedding_slug: true }
    });
    res.json({
      success: true,
      data: {
        ...(setting || {}),
        wedding_slug: user?.wedding_slug || null
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateWeddingSetting = async (req, res) => {
  try {
    const { bride_name, groom_name, wedding_date, wedding_time, wedding_location, wedding_slug, bride_short_desc, groom_short_desc } = req.body;

    // Cập nhật wedding_slug trong bảng User nếu có truyền lên
    if (wedding_slug !== undefined) {
      const slugify = require('../utils/slugify');
      const cleanSlug = wedding_slug ? slugify(wedding_slug) : null;

      if (cleanSlug) {
        // Kiểm tra xem slug có bị trùng với user khác không
        const existingUser = await prisma.user.findFirst({
          where: {
            wedding_slug: cleanSlug,
            id: { not: req.user.id }
          }
        });
        if (existingUser) {
          return res.status(400).json({ success: false, message: "Đường dẫn (slug) này đã được sử dụng bởi người dùng khác" });
        }
      }

      await prisma.user.update({
        where: { id: req.user.id },
        data: { wedding_slug: cleanSlug }
      });
    }

    // Xử lý upload ảnh cô dâu và chú rể
    let bride_image_url = undefined;
    let groom_image_url = undefined;

    if (req.files) {
      if (req.files['bride_image'] && req.files['bride_image'][0]) {
        bride_image_url = `/uploads/places/${req.files['bride_image'][0].filename}`;
      }
      if (req.files['groom_image'] && req.files['groom_image'][0]) {
        groom_image_url = `/uploads/places/${req.files['groom_image'][0].filename}`;
      }
    }

    let setting = await prisma.weddingSetting.findUnique({ where: { user_id: req.user.id } });

    // Thu thập dữ liệu cập nhật
    const updateData = {};
    if (bride_name !== undefined) updateData.bride_name = bride_name;
    if (groom_name !== undefined) updateData.groom_name = groom_name;
    if (wedding_date !== undefined) updateData.wedding_date = new Date(wedding_date);
    if (wedding_time !== undefined) updateData.wedding_time = wedding_time;
    if (wedding_location !== undefined) updateData.wedding_location = wedding_location;
    if (bride_short_desc !== undefined) updateData.bride_short_desc = bride_short_desc;
    if (groom_short_desc !== undefined) updateData.groom_short_desc = groom_short_desc;
    
    // Nếu có ảnh mới thì cập nhật, đồng thời xóa ảnh cũ nếu có
    if (bride_image_url !== undefined) {
      if (setting && setting.bride_image_url) {
        const deleteFile = require('../utils/deleteFile');
        deleteFile(setting.bride_image_url);
      }
      updateData.bride_image_url = bride_image_url;
    }
    if (groom_image_url !== undefined) {
      if (setting && setting.groom_image_url) {
        const deleteFile = require('../utils/deleteFile');
        deleteFile(setting.groom_image_url);
      }
      updateData.groom_image_url = groom_image_url;
    }

    if (setting) {
      setting = await prisma.weddingSetting.update({
        where: { user_id: req.user.id },
        data: updateData
      });
    } else {
      setting = await prisma.weddingSetting.create({
        data: {
          user_id: req.user.id,
          bride_name: bride_name || '',
          groom_name: groom_name || '',
          wedding_date: wedding_date ? new Date(wedding_date) : new Date(),
          wedding_time,
          wedding_location,
          bride_image_url,
          groom_image_url,
          bride_short_desc,
          groom_short_desc
        }
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { wedding_slug: true }
    });

    res.json({
      success: true,
      data: {
        ...setting,
        wedding_slug: user?.wedding_slug || null
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- HERO BANNER ---
exports.getHeroBanners = async (req, res) => {
  try {
    const banners = await prisma.heroBanner.findMany({ where: { user_id: req.user.id }, orderBy: { sort_order: 'asc' } });
    res.json({ success: true, data: banners });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createHeroBanner = async (req, res) => {
  try {
    const { title, subtitle, sort_order } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
    if (!image_url) return res.status(400).json({ success: false, message: "Image is required" });

    const banner = await prisma.heroBanner.create({
      data: { user_id: req.user.id, title, subtitle, sort_order: sort_order || 0, image_url }
    });
    res.status(201).json({ success: true, data: banner });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteHeroBanner = async (req, res) => {
  try {
    const banner = await prisma.heroBanner.findFirst({ where: { id: parseInt(req.params.id), user_id: req.user.id } });
    if (!banner) return res.status(404).json({ success: false, message: "Banner not found" });
    await prisma.heroBanner.delete({ where: { id: banner.id } });
    res.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- LOVE STORY ---
exports.getLoveStories = async (req, res) => {
  try {
    const stories = await prisma.loveStory.findMany({ where: { user_id: req.user.id }, orderBy: { date: 'asc' } });
    res.json({ success: true, data: stories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createLoveStory = async (req, res) => {
  try {
    const { title, date, description, sort_order } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
    const story = await prisma.loveStory.create({
      data: { user_id: req.user.id, title, date: new Date(date), description, sort_order: sort_order || 0, image_url }
    });
    res.status(201).json({ success: true, data: story });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteLoveStory = async (req, res) => {
  try {
    const story = await prisma.loveStory.findFirst({ where: { id: parseInt(req.params.id), user_id: req.user.id } });
    if (!story) return res.status(404).json({ success: false, message: "Not found" });
    if (story.image_url) {
      const deleteFile = require('../utils/deleteFile');
      deleteFile(story.image_url);
    }
    await prisma.loveStory.delete({ where: { id: story.id } });
    res.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateLoveStory = async (req, res) => {
  try {
    const storyId = parseInt(req.params.id);
    const { title, date, description, sort_order } = req.body;

    let story = await prisma.loveStory.findFirst({
      where: { id: storyId, user_id: req.user.id }
    });
    if (!story) {
      return res.status(404).json({ success: false, message: "Không tìm thấy câu chuyện tình yêu" });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (date !== undefined) updateData.date = new Date(date);
    if (description !== undefined) updateData.description = description;
    if (sort_order !== undefined) updateData.sort_order = parseInt(sort_order) || 0;

    if (req.file) {
      // Xóa ảnh cũ nếu có
      if (story.image_url) {
        const deleteFile = require('../utils/deleteFile');
        deleteFile(story.image_url);
      }
      updateData.image_url = `/uploads/places/${req.file.filename}`;
    }

    story = await prisma.loveStory.update({
      where: { id: storyId },
      data: updateData
    });

    res.json({ success: true, data: story });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- WEDDING EVENT ---
exports.getWeddingEvents = async (req, res) => {
  try {
    const events = await prisma.weddingEvent.findMany({ where: { user_id: req.user.id }, orderBy: { sort_order: 'asc' } });
    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createWeddingEvent = async (req, res) => {
  try {
    const { title, date, start_time, end_time, location, description, icon, sort_order } = req.body;
    const event = await prisma.weddingEvent.create({
      data: { user_id: req.user.id, title, date: new Date(date), start_time, end_time, location, description, icon, sort_order: sort_order || 0 }
    });
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteWeddingEvent = async (req, res) => {
  try {
    const event = await prisma.weddingEvent.findFirst({ where: { id: parseInt(req.params.id), user_id: req.user.id } });
    if (!event) return res.status(404).json({ success: false, message: "Not found" });
    await prisma.weddingEvent.delete({ where: { id: event.id } });
    res.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- QR CODES ---
exports.getQRCodes = async (req, res) => {
  try {
    const qrs = await prisma.qRCode.findMany({ where: { user_id: req.user.id } });
    res.json({ success: true, data: qrs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createQRCode = async (req, res) => {
  try {
    const { title, target_url, description } = req.body;
    let image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
    
    // Generate QR if target_url provided and no image_url
    if (target_url && !image_url) {
      const QRCodeLib = require('qrcode');
      image_url = await QRCodeLib.toDataURL(target_url);
    }

    const qr = await prisma.qRCode.create({
      data: { user_id: req.user.id, title, target_url, description, image_url }
    });
    res.status(201).json({ success: true, data: qr });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteQRCode = async (req, res) => {
  try {
    const qr = await prisma.qRCode.findFirst({ where: { id: parseInt(req.params.id), user_id: req.user.id } });
    if (!qr) return res.status(404).json({ success: false, message: "Not found" });
    await prisma.qRCode.delete({ where: { id: qr.id } });
    res.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- ALBUMS ---
exports.getAlbums = async (req, res) => {
  try {
    const albums = await prisma.weddingAlbum.findMany({ 
      where: { user_id: req.user.id },
      include: { images: true }
    });
    res.json({ success: true, data: albums });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createAlbum = async (req, res) => {
  try {
    const { title, sort_order } = req.body;
    const cover_image = req.file ? `/uploads/${req.file.filename}` : req.body.cover_image;
    const album = await prisma.weddingAlbum.create({
      data: { user_id: req.user.id, title, sort_order: sort_order || 0, cover_image }
    });
    res.status(201).json({ success: true, data: album });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteAlbum = async (req, res) => {
  try {
    const album = await prisma.weddingAlbum.findFirst({ where: { id: parseInt(req.params.id), user_id: req.user.id } });
    if (!album) return res.status(404).json({ success: false, message: "Not found" });
    await prisma.weddingAlbum.delete({ where: { id: album.id } });
    res.json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- RSVP ---
exports.getRSVPs = async (req, res) => {
  try {
    const rsvps = await prisma.rSVP.findMany({ where: { user_id: req.user.id }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: rsvps });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- GUEST MESSAGES ---
exports.getGuestMessages = async (req, res) => {
  try {
    const messages = await prisma.guestMessage.findMany({ where: { user_id: req.user.id }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.approveGuestMessage = async (req, res) => {
  try {
    const msg = await prisma.guestMessage.findFirst({ where: { id: parseInt(req.params.id), user_id: req.user.id } });
    if (!msg) return res.status(404).json({ success: false, message: "Not found" });
    const updated = await prisma.guestMessage.update({
      where: { id: msg.id },
      data: { is_approved: true }
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- DASHBOARD SUMMARY ---
exports.getSummary = async (req, res) => {
  try {
    const uid = req.user.id;
    
    const setting = await prisma.weddingSetting.findUnique({ where: { user_id: uid } });
    const rsvps = await prisma.rSVP.findMany({ where: { user_id: uid } });
    const messages = await prisma.guestMessage.findMany({ where: { user_id: uid } });
    const albums = await prisma.weddingAlbum.count({ where: { user_id: uid } });
    const schedules = await prisma.weddingScheduleEvent.findMany({ where: { user_id: uid } });

    let daysUntilWedding = 0;
    if (setting && setting.wedding_date) {
      daysUntilWedding = Math.ceil((new Date(setting.wedding_date) - new Date()) / (1000 * 60 * 60 * 24));
    }

    res.json({
      success: true,
      data: {
        weddingDate: setting?.wedding_date,
        daysUntilWedding,
        totalRSVP: rsvps.length,
        attendingGuests: rsvps.filter(r => r.status === 'attending').reduce((acc, curr) => acc + curr.guests, 0),
        notAttendingGuests: rsvps.filter(r => r.status === 'not_attending').length,
        maybeGuests: rsvps.filter(r => r.status === 'maybe').length,
        totalGuestMessages: messages.length,
        pendingGuestMessages: messages.filter(m => !m.is_approved).length,
        totalAlbums: albums,
        totalScheduleEvents: schedules.length,
        pendingScheduleEvents: schedules.filter(s => s.status === 'pending').length,
        doneScheduleEvents: schedules.filter(s => s.status === 'done').length,
        upcomingEvents: schedules.filter(s => s.status === 'pending' && new Date(s.event_date) >= new Date()).slice(0, 5)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
