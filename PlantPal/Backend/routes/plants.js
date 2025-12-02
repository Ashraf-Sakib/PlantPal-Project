import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const plants = await prisma.plant.findMany({
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      data: plants
    });
  } catch (error) {
    console.error('Get plants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plants'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const plant = await prisma.plant.findUnique({
      where: { id: parseInt(id) }
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        message: 'Plant not found'
      });
    }

    res.json({
      success: true,
      data: plant
    });
  } catch (error) {
    console.error('Get plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plant'
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, species, description, imageUrl, wateringFrequency, sunlight } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Plant name is required'
      });
    }

    const plant = await prisma.plant.create({
      data: {
        name,
        species,
        description,
        imageUrl,
        wateringFrequency: wateringFrequency ? parseInt(wateringFrequency) : null,
        sunlight
      }
    });

    res.status(201).json({
      success: true,
      data: plant
    });
  } catch (error) {
    console.error('Create plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create plant'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, species, description, imageUrl, wateringFrequency, sunlight } = req.body;

    const plant = await prisma.plant.update({
      where: { id: parseInt(id) },
      data: {
        name,
        species,
        description,
        imageUrl,
        wateringFrequency: wateringFrequency ? parseInt(wateringFrequency) : null,
        sunlight
      }
    });

    res.json({
      success: true,
      data: plant
    });
  } catch (error) {
    console.error('Update plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update plant'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.plant.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Plant deleted successfully'
    });
  } catch (error) {
    console.error('Delete plant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete plant'
    });
  }
});

export default router;
