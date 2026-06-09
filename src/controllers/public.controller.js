const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getSiteData = async (req, res) => {
  try {
    const { slug } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { wedding_slug: slug },
      include: {
        weddingSettings: true,
        heroBanners: { orderBy: { sort_order: 'asc' } },
        loveStories: { orderBy: { date: 'asc' } },
        weddingEvents: { orderBy: { sort_order: 'asc' } },
        qrCodes: true,
        weddingAlbums: {
          orderBy: { sort_order: 'asc' },
          include: { images: { orderBy: { sort_order: 'asc' } } }
        },
        guestMessages: {
          where: { is_approved: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "Wedding site not found" });
    }

    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          avatar_url: user.avatar_url,
          phone: user.phone
        },
        weddingSetting: user.weddingSettings[0] || null,
        heroBanners: user.heroBanners,
        loveStories: user.loveStories,
        weddingEvents: user.weddingEvents,
        qrCodes: user.qrCodes,
        albums: user.weddingAlbums,
        guestMessages: user.guestMessages
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.submitRSVP = async (req, res) => {
  try {
    const { slug } = req.params;
    const user = await prisma.user.findUnique({ where: { wedding_slug: slug } });
    if (!user) return res.status(404).json({ success: false, message: "Wedding site not found" });

    const { name, phone, email, status, guests, note } = req.body;
    if (!name || !status) {
      return res.status(400).json({ success: false, message: "Name and status are required" });
    }

    const rsvp = await prisma.rSVP.create({
      data: {
        user_id: user.id,
        name, phone, email, status, guests: guests || 1, note
      }
    });

    res.status(201).json({ success: true, message: "RSVP submitted successfully", data: rsvp });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.submitGuestMessage = async (req, res) => {
  try {
    const { slug } = req.params;
    const user = await prisma.user.findUnique({ where: { wedding_slug: slug } });
    if (!user) return res.status(404).json({ success: false, message: "Wedding site not found" });

    const { sender_name, message } = req.body;
    if (!sender_name || !message) {
      return res.status(400).json({ success: false, message: "Sender name and message are required" });
    }

    const msg = await prisma.guestMessage.create({
      data: {
        user_id: user.id,
        sender_name,
        message,
        is_approved: false // defaults to false
      }
    });

    res.status(201).json({ success: true, message: "Message submitted and pending approval", data: msg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
