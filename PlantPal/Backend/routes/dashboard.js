import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/stats', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const uid = parseInt(userId);

    const total = await prisma.userPlant.count({
      where: { userId: uid }
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const watered = await prisma.userPlant.count({
      where: {
        userId: uid,
        lastWatered: { gte: today }
      }
    });

    const sevenDays = new Date();
    sevenDays.setDate(sevenDays.getDate() - 7);
    
    const needs = await prisma.userPlant.count({
      where: {
        userId: uid,
        OR: [
          { lastWatered: null },
          { lastWatered: { lt: sevenDays } }
        ]
      }
    });

    const recent = await prisma.userPlant.findMany({
      where: { userId: uid },
      include: { plant: true },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    res.json({
      success: true,
      data: {
        totalPlants: total,
        wateredToday: watered,
        needsWatering: needs,
        recentPlants: recent
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
});

export default router;
