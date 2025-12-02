/* eslint-env node */
/* global process */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create some sample plants
  const plants = await Promise.all([
    prisma.plant.create({
      data: {
        name: 'Snake Plant',
        species: 'Sansevieria trifasciata',
        description: 'Low maintenance plant that can survive in low light conditions.',
        wateringFrequency: 14,
        sunlight: 'Low to bright indirect'
      }
    }),
    prisma.plant.create({
      data: {
        name: 'Pothos',
        species: 'Epipremnum aureum',
        description: 'Easy to care for trailing vine with heart-shaped leaves.',
        wateringFrequency: 7,
        sunlight: 'Low to moderate indirect'
      }
    }),
    prisma.plant.create({
      data: {
        name: 'Spider Plant',
        species: 'Chlorophytum comosum',
        description: 'Hardy plant with long, arching leaves and small plantlets.',
        wateringFrequency: 7,
        sunlight: 'Bright indirect'
      }
    }),
    prisma.plant.create({
      data: {
        name: 'Peace Lily',
        species: 'Spathiphyllum',
        description: 'Beautiful flowering plant that thrives in shade.',
        wateringFrequency: 5,
        sunlight: 'Low to moderate indirect'
      }
    }),
    prisma.plant.create({
      data: {
        name: 'Monstera',
        species: 'Monstera deliciosa',
        description: 'Tropical plant with large, distinctive split leaves.',
        wateringFrequency: 7,
        sunlight: 'Bright indirect'
      }
    }),
    prisma.plant.create({
      data: {
        name: 'Aloe Vera',
        species: 'Aloe barbadensis miller',
        description: 'Succulent with medicinal properties. Very drought tolerant.',
        wateringFrequency: 21,
        sunlight: 'Bright direct or indirect'
      }
    })
  ]);

  console.log(`Created ${plants.length} plants`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
