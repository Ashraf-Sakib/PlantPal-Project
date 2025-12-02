import React, { useState } from 'react';
import { Search, Loader, X, Leaf } from 'lucide-react';
import { plantApiService } from '../../services/plantApi';

const PlantSearchModal = ({ isOpen, onClose, onSelectPlant }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Show popular plants on initial load
  React.useEffect(() => {
    if (isOpen && searchResults.length === 0) {
      loadPopularPlants();
    }
  }, [isOpen, searchResults.length]);

  const loadPopularPlants = async () => {
    setLoading(true);
    try {
      const result = await plantApiService.searchPlants('');
      if (result.success && result.data.length > 0) {
        setSearchResults(result.data);
      }
    } catch (err) {
      console.error('Error loading popular plants:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    setError('');

    // Auto-search as user types (with debounce would be better in production)
    if (query.length >= 1) {
      setLoading(true);
      try {
        const result = await plantApiService.searchPlants(query);
        
        if (result.success) {
          setSearchResults(result.data);
          if (result.data.length === 0) {
            setError('No plants found. Try a different search term.');
          }
        } else {
          setError('Failed to search plants. Please try again.');
        }
      } catch (err) {
        console.error('Error searching plants:', err);
        setError('Error searching plants. Please try again.');
      } finally {
        setLoading(false);
      }
    } else if (query.length === 0) {
      // Show all plants when search is cleared
      loadPopularPlants();
    }
  };

  const handleSelectPlant = async (plant) => {
    setLoading(true);
    try {
      // Get detailed info about the plant (if available)
      const details = await plantApiService.getPlantDetails(plant.id);
      
      let plantData = plant;
      if (details.success && details.data) {
        plantData = { ...plant, ...details.data };
      }
      
      // Map API data to your form structure
      onSelectPlant({
        name: plantData.common_name || plant.common_name,
        scientificName: Array.isArray(plantData.scientific_name) 
          ? plantData.scientific_name[0] 
          : plantData.scientific_name,
        imageUrl: plantData.default_image?.original_url || 
                  plantData.default_image?.medium_url,
        sunlight: Array.isArray(plantData.sunlight) 
          ? plantData.sunlight[0] 
          : plantData.sunlight,
        wateringFrequency: plantData.watering || plantData.watering_period || '7',
        description: plantData.description || `${plantData.common_name} plant`,
        cycle: plantData.cycle || '',
        watering: plantData.watering || '',
        careLevel: plantData.care_level || ''
      });
      
      onClose();
    } catch (err) {
      console.error('Error getting plant details:', err);
      // Still select with basic info
      onSelectPlant({
        name: plant.common_name,
        scientificName: Array.isArray(plant.scientific_name) 
          ? plant.scientific_name[0] 
          : plant.scientific_name,
        imageUrl: plant.default_image?.medium_url
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">Search Plant Database</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Form */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Start typing a plant name (e.g., M for Monstera, S for Snake Plant)"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              autoFocus
            />
          </div>
          {error && (
            <p className="text-red-600 text-sm mt-2">{error}</p>
          )}
          {!searchQuery && (
            <p className="text-gray-500 text-sm mt-2">
              💡 Tip: Start typing to filter plants instantly
            </p>
          )}
        </div>

        {/* Results */}
        <div className="overflow-y-auto max-h-[50vh] p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 text-green-600 animate-spin" />
            </div>
          ) : searchResults.length > 0 ? (
            <>
              {searchQuery && (
                <p className="text-sm text-gray-600 mb-3">
                  Found {searchResults.length} plant{searchResults.length !== 1 ? 's' : ''} matching "{searchQuery}"
                </p>
              )}
              {!searchQuery && (
                <p className="text-sm text-gray-600 mb-3">
                  Popular houseplants - Click any to select:
                </p>
              )}
              <div className="grid grid-cols-1 gap-3">
                {searchResults.map((plant) => (
                  <div
                    key={plant.id}
                    onClick={() => handleSelectPlant(plant)}
                    className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 cursor-pointer transition-all"
                  >
                    {plant.default_image?.thumbnail ? (
                      <img
                        src={plant.default_image.thumbnail}
                        alt={plant.common_name}
                        className="w-16 h-16 rounded-lg object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div 
                      className="w-16 h-16 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg items-center justify-center"
                      style={{ display: plant.default_image?.thumbnail ? 'none' : 'flex' }}
                    >
                      <Leaf className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{plant.common_name}</h3>
                      <p className="text-sm text-gray-500 italic">{plant.scientific_name}</p>
                      {plant.watering && (
                        <p className="text-xs text-gray-600 mt-1">
                          💧 {plant.watering} watering
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Start typing to search plants</p>
              <p className="text-sm mt-1">Popular: Monstera, Snake Plant, Pothos, Aloe Vera</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50">
          <p className="text-xs text-gray-600 text-center">
            Plant data provided by Perenual API • 600,000+ species
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlantSearchModal;
