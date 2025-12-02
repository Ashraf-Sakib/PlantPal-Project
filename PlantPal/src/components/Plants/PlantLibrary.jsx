import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { plantService } from '../../services/plants';
import Toast from '../common/Toast';
import LoadingSkeleton from '../common/LoadingSkeleton';
import { 
  Leaf, 
  ArrowLeft, 
  Search, 
  Filter,
  Droplets,
  Sun,
  Heart,
  Trash2,
  Edit,
  Plus,
  Check
} from 'lucide-react';

const PlantLibrary = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all'); // 'all', 'needs-water', 'watered'
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const fetchUserPlants = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const response = await plantService.getUserPlants(user.id);
      if (response.success) {
        setPlants(response.data);
      }
    } catch (error) {
      console.error('Error fetching plants:', error);
      setError('Failed to load plants');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchUserPlants();
  }, [fetchUserPlants]);

  // Check if plant needs water
  const needsWater = (userPlant) => {
    if (!userPlant.lastWatered || !userPlant.plant?.wateringFrequency) return true;
    const daysSinceWatering = Math.floor(
      (new Date() - new Date(userPlant.lastWatered)) / (1000 * 60 * 60 * 24)
    );
    return daysSinceWatering >= userPlant.plant.wateringFrequency;
  };

  const handleWaterPlant = async (plantId, e) => {
    e.stopPropagation();
    try {
      const response = await plantService.waterPlant(plantId);
      if (response.success) {
        await fetchUserPlants();
        setToast({ message: '🌱 Plant watered successfully!', type: 'success' });
      }
    } catch (error) {
      console.error('Error watering plant:', error);
      setToast({ message: error.response?.data?.message || 'Failed to water plant', type: 'error' });
    }
  };

  const handleDeletePlant = async (plantId, plantName, e) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to remove "${plantName}" from your collection?`)) {
      return;
    }
    
    try {
      const response = await plantService.deleteUserPlant(plantId);
      if (response.success) {
        await fetchUserPlants();
        setToast({ message: `🗑️ "${plantName}" removed from your collection`, type: 'success' });
      }
    } catch (error) {
      console.error('Error deleting plant:', error);
      setToast({ message: 'Failed to delete plant', type: 'error' });
    }
  };

  const handleEditPlant = (plantId, e) => {
    e.stopPropagation();
    setToast({ message: '✏️ Edit functionality coming soon!', type: 'info' });
  };

  const formatLastWatered = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const watered = new Date(date);
    const diffInDays = Math.floor((now - watered) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  const filteredPlants = plants.filter(userPlant => {
    const plant = userPlant.plant;
    const name = userPlant.nickname || plant?.name || '';
    const species = plant?.species || '';
    const location = userPlant.location || '';
    
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         species.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.toLowerCase().includes(searchTerm.toLowerCase()); //added location for searching
    
    // Filter by watering status
    if (filterCategory === 'needs-water') {
      return matchesSearch && needsWater(userPlant);
    } else if (filterCategory === 'watered') {
      return matchesSearch && !needsWater(userPlant);
    }
    
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-green-50 rounded-lg transition-all duration-300 transform hover:scale-110"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-2 rounded-xl shadow-lg">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Plant Library</h1>
                <p className="text-sm text-gray-500">{filteredPlants.length} plants in your collection 🌿</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="card mb-8 bg-white/80 backdrop-blur-lg border border-green-100">
          <div className="flex flex-col gap-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="🔍 Search plants by name, species, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10 outline-none"
                aria-label="Search plants"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 ${
                  filterCategory === 'all'
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                All Plants ({plants.length})
              </button>
              <button
                onClick={() => setFilterCategory('needs-water')}
                className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center gap-2 transform hover:scale-105 ${
                  filterCategory === 'needs-water'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                    : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                }`}
              >
                <Droplets className="w-4 h-4" />
                Needs Water ({plants.filter(p => needsWater(p)).length})
              </button>
              <button
                onClick={() => setFilterCategory('watered')}
                className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center gap-2 transform hover:scale-105 ${
                  filterCategory === 'watered'
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                    : 'bg-green-50 text-green-700 hover:bg-green-100'
                }`}
              >
                <Check className="w-4 h-4" />
                Recently Watered ({plants.filter(p => !needsWater(p)).length})
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="card bg-red-50 border border-red-200 mb-8">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {loading ? (
          <LoadingSkeleton count={6} />
        ) : filteredPlants.length === 0 ? (
          <div className="card text-center py-16 bg-white/80 backdrop-blur-lg">
            <div className="flex flex-col items-center animate-fade-in">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-8 rounded-full mb-6">
                <Leaf className="w-16 h-16 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No plants found</h3>
              <p className="text-gray-500 mb-8 text-lg">
                {searchTerm
                  ? 'Try adjusting your search criteria'
                  : 'Start growing your collection today!'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => navigate('/add-plant')}
                  className="btn-primary flex items-center gap-2 text-lg px-8 py-4"
                >
                  <Plus className="w-6 h-6" />
                  Add Your First Plant
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlants.map((userPlant) => {
              const plant = userPlant.plant;
              const plantNeedsWater = needsWater(userPlant);
              
              return (
                <div key={userPlant.id} className={`card group hover:shadow-2xl transition-all duration-300 relative transform hover:-translate-y-2 ${
                  plantNeedsWater ? 'border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-orange-50' : 'border-2 border-green-400 bg-gradient-to-br from-green-50 to-emerald-50'
                }`}>
                  {/* Status Badge */}
                  <div className="absolute top-2 left-2 z-20">
                    {plantNeedsWater ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg animate-pulse">
                        <Droplets className="w-3 h-3" />
                        Needs Water
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold rounded-full shadow-lg">
                        <Check className="w-3 h-3" />
                        Watered
                      </span>
                    )}
                  </div>
                  
                  {/* Plant Image */}
                  <div className="relative mb-4">
                    <div className="w-full h-48 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg flex items-center justify-center overflow-hidden">
                      {plant?.imageUrl ? (
                        <img 
                          src={plant.imageUrl} 
                          alt={userPlant.nickname || plant.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Leaf className="w-16 h-16 text-green-400" />
                      )}
                    </div>
                  </div>

                  {/* Plant Info */}
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">
                      {userPlant.nickname || plant?.name || 'Unknown Plant'}
                    </h3>
                    <p className="text-sm text-gray-500 italic mb-2">
                      {plant?.species || 'No species info'}
                    </p>
                    {userPlant.location && (
                      <span className="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                        {userPlant.location}
                      </span>
                    )}
                  </div>

                  {/* Care Info */}
                  <div className="space-y-2 mb-4 pb-4 border-b border-gray-200">
                    {plant?.wateringFrequency && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Droplets className="w-4 h-4 text-blue-600" />
                        <span>Every {plant.wateringFrequency} days</span>
                      </div>
                    )}
                    {plant?.sunlight && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Sun className="w-4 h-4 text-amber-600" />
                        <span>{plant.sunlight}</span>
                      </div>
                    )}
                    <div className="text-xs text-gray-500">
                      Last watered: {formatLastWatered(userPlant.lastWatered)}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => handleWaterPlant(userPlant.id, e)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-300 text-sm font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      <Droplets className="w-4 h-4" />
                      Water
                    </button>
                    <button 
                      onClick={(e) => handleEditPlant(userPlant.id, e)}
                      className="p-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-all duration-300 hover:shadow-md transform hover:-translate-y-0.5"
                      aria-label="Edit plant"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => handleDeletePlant(userPlant.id, userPlant.nickname || plant?.name, e)}
                      className="p-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all duration-300 hover:shadow-md transform hover:-translate-y-0.5"
                      aria-label="Delete plant"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default PlantLibrary;