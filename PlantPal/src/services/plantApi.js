// External Plant API Integration
// Using Perenual API with local fallback

const PERENUAL_API_BASE = 'https://perenual.com/api';
const PERENUAL_API_KEY = import.meta.env.VITE_PERENUAL_API_KEY;

export const plantApiService = {
  // Search plants by name - Using Perenual API with local fallback
  searchPlants: async (query) => {
    try {
      // If API key is configured, try Perenual API first
      if (PERENUAL_API_KEY && PERENUAL_API_KEY !== 'your-api-key-here') {
        try {
          const response = await fetch(
            `${PERENUAL_API_BASE}/species-list?key=${PERENUAL_API_KEY}&q=${encodeURIComponent(query || '')}&page=1`
          );
          
          if (response.ok) {
            const result = await response.json();
            
            // Transform Perenual data to our format
            const plants = result.data.map(plant => ({
              id: `perenual-${plant.id}`,
              common_name: plant.common_name,
              scientific_name: plant.scientific_name?.[0] || '',
              tags: [],
              default_image: {
                thumbnail: plant.default_image?.thumbnail || plant.default_image?.small_url,
                medium_url: plant.default_image?.medium_url,
                original_url: plant.default_image?.original_url
              },
              cycle: plant.cycle,
              watering: plant.watering,
              sunlight: plant.sunlight || [],
              description: `${plant.common_name} - ${plant.type || 'Plant'}`
            }));
            
            return {
              success: true,
              data: plants,
              source: 'perenual'
            };
          }
        } catch (apiError) {
          console.warn('Perenual API error, falling back to local database:', apiError);
        }
      }
      
      // Fallback to local database
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const allPlants = getAllPlants();
      
      // If no query, return all plants
      if (!query || query.trim() === '') {
        return {
          success: true,
          data: allPlants,
          source: 'local'
        };
      }
      
      // Filter plants by search query
      const searchLower = query.toLowerCase();
      const filteredPlants = allPlants.filter(plant => 
        plant.common_name.toLowerCase().includes(searchLower) ||
        plant.scientific_name.toLowerCase().includes(searchLower) ||
        plant.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
      
      return {
        success: true,
        data: filteredPlants,
        source: 'local'
      };
    } catch (error) {
      console.error('Plant search error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get plant details by ID
  getPlantDetails: async (id) => {
    try {
      // Check if it's a Perenual ID
      if (id.startsWith('perenual-') && PERENUAL_API_KEY) {
        const perenualId = id.replace('perenual-', '');
        const response = await fetch(
          `${PERENUAL_API_BASE}/species/details/${perenualId}?key=${PERENUAL_API_KEY}`
        );
        
        if (response.ok) {
          const plant = await response.json();
          return {
            success: true,
            data: {
              id: `perenual-${plant.id}`,
              common_name: plant.common_name,
              scientific_name: plant.scientific_name?.[0] || '',
              tags: [],
              default_image: {
                thumbnail: plant.default_image?.thumbnail,
                medium_url: plant.default_image?.medium_url,
                original_url: plant.default_image?.original_url
              },
              cycle: plant.cycle,
              watering: plant.watering,
              sunlight: plant.sunlight || [],
              description: plant.description || `${plant.common_name} - ${plant.type || 'Plant'}`
            },
            source: 'perenual'
          };
        }
      }
      
      // Fallback to local database
      const plant = getAllPlants().find(p => p.id === id);
      return {
        success: !!plant,
        data: plant || null,
        source: 'local'
      };
    } catch (error) {
      console.error('Plant details error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};

// Comprehensive plant database
function getAllPlants() {
  return [
    {
      id: 'plant-1',
      common_name: 'Monstera Deliciosa',
      scientific_name: 'Monstera deliciosa',
      tags: ['monstera', 'swiss cheese', 'split leaf', 'tropical'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200',
        medium_url: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400',
        original_url: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['bright indirect'],
      description: 'Popular tropical plant with large split leaves'
    },
    {
      id: 'plant-2',
      common_name: 'Snake Plant',
      scientific_name: 'Sansevieria trifasciata',
      tags: ['snake', 'mother in law tongue', 'sansevieria', 'succulent'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bb4?w=200',
        medium_url: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bb4?w=400',
        original_url: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bb4?w=800'
      },
      cycle: 'Perennial',
      watering: 'Minimal',
      sunlight: ['low to bright indirect'],
      description: 'Extremely hardy, low-maintenance succulent'
    },
    {
      id: 'plant-3',
      common_name: 'Pothos',
      scientific_name: 'Epipremnum aureum',
      tags: ['pothos', 'devils ivy', 'golden pothos', 'vine'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b19?w=200',
        medium_url: 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b19?w=400',
        original_url: 'https://images.unsplash.com/photo-1614594895304-fe7116ac3b19?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['low to bright indirect'],
      description: 'Easy-care trailing plant with heart-shaped leaves'
    },
    {
      id: 'plant-4',
      common_name: 'Fiddle Leaf Fig',
      scientific_name: 'Ficus lyrata',
      tags: ['fiddle', 'fig', 'ficus', 'tree'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1545239705-1564e58b9e4a?w=200',
        medium_url: 'https://images.unsplash.com/photo-1545239705-1564e58b9e4a?w=400',
        original_url: 'https://images.unsplash.com/photo-1545239705-1564e58b9e4a?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['bright indirect'],
      description: 'Statement plant with large, violin-shaped leaves'
    },
    {
      id: 'plant-5',
      common_name: 'Peace Lily',
      scientific_name: 'Spathiphyllum wallisii',
      tags: ['peace lily', 'spathiphyllum', 'white flower'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=200',
        medium_url: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=400',
        original_url: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=800'
      },
      cycle: 'Perennial',
      watering: 'Frequent',
      sunlight: ['low to bright indirect'],
      description: 'Beautiful flowering plant, good for low light'
    },
    {
      id: 'plant-6',
      common_name: 'Rubber Plant',
      scientific_name: 'Ficus elastica',
      tags: ['rubber', 'ficus', 'tree'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1626281805197-a423cef51e11?w=200',
        medium_url: 'https://images.unsplash.com/photo-1626281805197-a423cef51e11?w=400',
        original_url: 'https://images.unsplash.com/photo-1626281805197-a423cef51e11?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['bright indirect'],
      description: 'Hardy plant with thick, glossy dark green leaves'
    },
    {
      id: 'plant-7',
      common_name: 'Spider Plant',
      scientific_name: 'Chlorophytum comosum',
      tags: ['spider', 'airplane plant', 'ribbon plant'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1572969176403-0d6e50b9ee5a?w=200',
        medium_url: 'https://images.unsplash.com/photo-1572969176403-0d6e50b9ee5a?w=400',
        original_url: 'https://images.unsplash.com/photo-1572969176403-0d6e50b9ee5a?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['bright indirect'],
      description: 'Easy-care plant with long, arching green and white striped leaves'
    },
    {
      id: 'plant-8',
      common_name: 'ZZ Plant',
      scientific_name: 'Zamioculcas zamiifolia',
      tags: ['zz', 'zamioculcas', 'zanzibar gem'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=200',
        medium_url: 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=400',
        original_url: 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=800'
      },
      cycle: 'Perennial',
      watering: 'Minimal',
      sunlight: ['low to bright indirect'],
      description: 'Nearly indestructible, very drought tolerant'
    },
    {
      id: 'plant-9',
      common_name: 'Aloe Vera',
      scientific_name: 'Aloe barbadensis miller',
      tags: ['aloe', 'succulent', 'medicinal'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1509937528035-ad76254b0356?w=200',
        medium_url: 'https://images.unsplash.com/photo-1509937528035-ad76254b0356?w=400',
        original_url: 'https://images.unsplash.com/photo-1509937528035-ad76254b0356?w=800'
      },
      cycle: 'Perennial',
      watering: 'Minimal',
      sunlight: ['full sun'],
      description: 'Medicinal succulent, great for skin care'
    },
    {
      id: 'plant-10',
      common_name: 'Philodendron',
      scientific_name: 'Philodendron hederaceum',
      tags: ['philodendron', 'heartleaf', 'vine'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1619374944643-f6cf4a8fcbce?w=200',
        medium_url: 'https://images.unsplash.com/photo-1619374944643-f6cf4a8fcbce?w=400',
        original_url: 'https://images.unsplash.com/photo-1619374944643-f6cf4a8fcbce?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['bright indirect'],
      description: 'Classic trailing houseplant with glossy heart-shaped leaves'
    },
    {
      id: 'plant-11',
      common_name: 'Chinese Money Plant',
      scientific_name: 'Pilea peperomioides',
      tags: ['pilea', 'money', 'coin', 'pancake plant', 'ufo plant'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=200',
        medium_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400',
        original_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['bright indirect'],
      description: 'Trendy plant with round, coin-shaped leaves'
    },
    {
      id: 'plant-12',
      common_name: 'Boston Fern',
      scientific_name: 'Nephrolepis exaltata',
      tags: ['fern', 'boston', 'sword fern'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1591958911259-bee2173bdccc?w=200',
        medium_url: 'https://images.unsplash.com/photo-1591958911259-bee2173bdccc?w=400',
        original_url: 'https://images.unsplash.com/photo-1591958911259-bee2173bdccc?w=800'
      },
      cycle: 'Perennial',
      watering: 'Frequent',
      sunlight: ['low to bright indirect'],
      description: 'Classic fern with feathery fronds, loves humidity'
    },
    {
      id: 'plant-13',
      common_name: 'Jade Plant',
      scientific_name: 'Crassula ovata',
      tags: ['jade', 'money tree', 'succulent', 'lucky plant'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1459156212016-c812468e2115?w=200',
        medium_url: 'https://images.unsplash.com/photo-1459156212016-c812468e2115?w=400',
        original_url: 'https://images.unsplash.com/photo-1459156212016-c812468e2115?w=800'
      },
      cycle: 'Perennial',
      watering: 'Minimal',
      sunlight: ['bright indirect to full sun'],
      description: 'Succulent with thick leaves, symbol of good luck'
    },
    {
      id: 'plant-14',
      common_name: 'Dracaena',
      scientific_name: 'Dracaena fragrans',
      tags: ['dracaena', 'corn plant', 'dragon tree'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1604998103924-89e012e5265a?w=200',
        medium_url: 'https://images.unsplash.com/photo-1604998103924-89e012e5265a?w=400',
        original_url: 'https://images.unsplash.com/photo-1604998103924-89e012e5265a?w=800'
      },
      cycle: 'Perennial',
      watering: 'Average',
      sunlight: ['low to bright indirect'],
      description: 'Tall, dramatic plant with striped leaves, great air purifier'
    },
    {
      id: 'plant-15',
      common_name: 'Calathea',
      scientific_name: 'Calathea ornata',
      tags: ['calathea', 'prayer plant', 'pinstripe', 'peacock plant'],
      default_image: {
        thumbnail: 'https://images.unsplash.com/photo-1610724970778-c6e1f7e3c1e9?w=200',
        medium_url: 'https://images.unsplash.com/photo-1610724970778-c6e1f7e3c1e9?w=400',
        original_url: 'https://images.unsplash.com/photo-1610724970778-c6e1f7e3c1e9?w=800'
      },
      cycle: 'Perennial',
      watering: 'Frequent',
      sunlight: ['low to bright indirect'],
      description: 'Stunning patterned pink and green leaves, loves humidity'
    }
  ];
}

// Alternative: Use Trefle API
const TREFLE_API_KEY = 'YOUR_TREFLE_API_KEY_HERE'; // Get at https://trefle.io/
const TREFLE_BASE_URL = 'https://trefle.io/api/v1';

export const trefleApiService = {
  // Search plants
  searchPlants: async (query) => {
    try {
      const response = await fetch(
        `${TREFLE_BASE_URL}/plants/search?token=${TREFLE_API_KEY}&q=${encodeURIComponent(query)}`
      );
      const data = await response.json();
      return {
        success: true,
        data: data.data || []
      };
    } catch (error) {
      console.error('Trefle API error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get plant by ID
  getPlantById: async (id) => {
    try {
      const response = await fetch(
        `${TREFLE_BASE_URL}/plants/${id}?token=${TREFLE_API_KEY}`
      );
      const data = await response.json();
      return {
        success: true,
        data: data.data
      };
    } catch (error) {
      console.error('Trefle API error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};
