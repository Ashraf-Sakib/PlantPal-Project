import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const plants = await prisma.userPlant.findMany({
      where: { userId: parseInt(userId) },
      include: { plant: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: plants
    });
  } catch (error) {
    console.error('Get user plants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user plants'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const plant = await prisma.userPlant.findUnique({
      where: { id: parseInt(id) },
      include: {
        plant: true,
        user: {
          select: {
            id: true,
            username: true,
            email: true
          }
        }
      }
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        message: 'User plant not found'
      });
    }

    res.json({
      success: true,
      data: plant
    });
  } catch (error) {
    console.error('Get user plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user plant'
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { userId, plantId, nickname, location, plantedDate, notes } = req.body;

    if (!userId || !plantId) {
      return res.status(400).json({
        success: false,
        message: 'User ID and Plant ID are required'
      });
    }

    const plant = await prisma.userPlant.create({
      data: {
        userId: parseInt(userId),
        plantId: parseInt(plantId),
        nickname,
        location,
        plantedDate: plantedDate ? new Date(plantedDate) : null,
        notes
      },
      include: { plant: true }
    });

    res.status(201).json({
      success: true,
      data: plant
    });
  } catch (error) {
    console.error('Add user plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add plant to collection'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nickname, location, plantedDate, lastWatered, notes } = req.body;

    const plant = await prisma.userPlant.update({
      where: { id: parseInt(id) },
      data: {
        nickname,
        location,
        plantedDate: plantedDate ? new Date(plantedDate) : undefined,
        lastWatered: lastWatered ? new Date(lastWatered) : undefined,
        notes
      },
      include: { plant: true }
    });

    res.json({
      success: true,
      data: plant
    });
  } catch (error) {
    console.error('Update user plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update plant'
    });
  }
});

router.post('/:id/water', async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      await tx.waterLog.create({
        data: {
          userPlantId: parseInt(id),
          wateredAt: new Date(),
          notes: notes || null
        }
      });

      const plant = await tx.userPlant.update({
        where: { id: parseInt(id) },
        data: { lastWatered: new Date() },
        include: { plant: true }
      });

      return plant;
    });

    res.json({
      success: true,
      data: result,
      message: 'Plant watered successfully! 💧'
    });
  } catch (error) {
    console.error('Water plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to water plant'
    });
  }
});

router.get('/:id/water-logs', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10 } = req.query;

    const logs = await prisma.waterLog.findMany({
      where: { userPlantId: parseInt(id) },
      orderBy: { wateredAt: 'desc' },
      take: parseInt(limit)
    });

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    console.error('Get water logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch watering history'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.userPlant.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Plant removed from collection'
    });
  } catch (error) {
    console.error('Delete user plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove plant'
    });
  }
});

export default router;
