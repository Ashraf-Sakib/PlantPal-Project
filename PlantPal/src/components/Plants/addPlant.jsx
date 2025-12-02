import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { plantService } from '../../services/plants';
import PlantSearchModal from './PlantSearchModal';
import { 
  Leaf, 
  ArrowLeft, 
  Upload, 
  Droplets, 
  Sun, 
  ThermometerSun,
  Calendar,
  AlertCircle,
  Search
} from 'lucide-react';
import { requestNotificationPermission, showNotification } from '../../utils/notifications';

const AddPlant = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    scientificName: '',
    category: '',
    wateringFrequency: '',
    sunlight: '',
    temperature: '',
    dateAcquired: '',
    notes: '',
    nickname: '',
    location: ''
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePlantSelect = (plantData) => {
    setFormData({
      ...formData,
      name: plantData.name || '',
      scientificName: plantData.scientificName || '',
      sunlight: plantData.sunlight || '',
      notes: plantData.description || formData.notes
    });
    
    if (plantData.imageUrl) {
      setImagePreview(plantData.imageUrl);
    }
    
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.name) {
      setError('Plant name is required');
      setLoading(false);
      return;
    }

    if (!user?.id) {
      setError('User not authenticated');
      setLoading(false);
      return;
    }

    try {
      // request notification permission in background (non-blocking)
      requestNotificationPermission().then((perm) => {
        if (perm === 'granted') {
          // user granted; future notifications will use showNotification
        }
      })
      // Step 1: Create the plant in the library
      const plantData = {
        name: formData.name,
        species: formData.scientificName,
        description: formData.notes || `${formData.name} plant`,
        imageUrl: imagePreview, // For now, using base64. In production, upload to cloud storage
        wateringFrequency: formData.wateringFrequency ? 
          parseInt(formData.wateringFrequency) : null,
        sunlight: formData.sunlight
      };

      const plantResponse = await plantService.createPlant(plantData);
      
      if (!plantResponse.success) {
        throw new Error('Failed to create plant');
      }

      // Step 2: Add the plant to user's collection
      const userPlantData = {
        userId: user.id,
        plantId: plantResponse.data.id,
        nickname: formData.nickname || formData.name,
        location: formData.location,
        plantedDate: formData.dateAcquired || null,
        notes: formData.notes
      };

      const userPlantResponse = await plantService.addUserPlant(userPlantData);

      if (userPlantResponse.success) {
        navigate('/library');
        // show a local notification (permission may have been requested earlier)
        showNotification('Plant added', {
          body: `${userPlantData.nickname || userPlantData.notes || plantData.name} added to your collection.`,
          icon: '/icons/icon-192.svg'
        })
      } else {
        throw new Error('Failed to add plant to collection');
      }
    } catch (err) {
      console.error('Error adding plant:', err);
      setError(err.message || 'Failed to add plant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Back to dashboard"
              disabled={loading}
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <div className="bg-green-600 p-2 rounded-xl">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Add New Plant</h1>
                <p className="text-sm text-gray-500">Track a new plant in your collection</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Quick Care Reference Guide */}
          <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
            <h3 className="text-base font-semibold text-green-900 mb-3 flex items-center gap-2">
              <Leaf className="w-5 h-5" />
              Quick Plant Care Reference
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/50 p-3 rounded-lg">
                <div className="font-semibold text-blue-700 mb-2 flex items-center gap-1">
                  <Droplets className="w-4 h-4" />
                  Watering Guide
                </div>
                <ul className="space-y-1 text-xs text-gray-700">
                  <li>• <strong>Weekly (7d):</strong> Most houseplants</li>
                  <li>• <strong>Bi-weekly (14d):</strong> Succulents</li>
                  <li>• <strong>3 weeks (21d):</strong> Snake plants</li>
                  <li>• <strong>Daily (1d):</strong> Ferns, tropical</li>
                </ul>
              </div>
              
              <div className="bg-white/50 p-3 rounded-lg">
                <div className="font-semibold text-amber-700 mb-2 flex items-center gap-1">
                  <Sun className="w-4 h-4" />
                  Light Guide
                </div>
                <ul className="space-y-1 text-xs text-gray-700">
                  <li>• <strong>Bright Indirect:</strong> Most popular</li>
                  <li>• <strong>Low Light:</strong> Snake, Pothos</li>
                  <li>• <strong>Full Sun:</strong> Cacti, Succulents</li>
                  <li>• <strong>Partial Sun:</strong> Herbs</li>
                </ul>
              </div>
              
              <div className="bg-white/50 p-3 rounded-lg">
                <div className="font-semibold text-red-700 mb-2 flex items-center gap-1">
                  <ThermometerSun className="w-4 h-4" />
                  Temperature Guide
                </div>
                <ul className="space-y-1 text-xs text-gray-700">
                  <li>• <strong>Moderate:</strong> Most plants (15-24°C)</li>
                  <li>• <strong>Warm:</strong> Tropical (24-30°C)</li>
                  <li>• <strong>Cool:</strong> Some herbs (10-15°C)</li>
                  <li>• <strong>Tip:</strong> Avoid cold drafts!</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Search Database Button */}
          <div className="card bg-gradient-to-r from-green-50 to-blue-50 border-2 border-dashed border-green-300">
            <div className="text-center py-6">
              <Search className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Don't know your plant details?
              </h3>
              <p className="text-gray-600 mb-4">
                Search our database of 600,000+ plants to auto-fill information
              </p>
              <button
                type="button"
                onClick={() => setShowSearchModal(true)}
                className="btn-primary flex items-center gap-2 mx-auto"
              >
                <Search className="w-5 h-5" />
                Search Plant Database
              </button>
            </div>
          </div>

          {/* Image Upload */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Plant Photo</h2>
            <div className="flex flex-col items-center">
              <div className="w-full max-w-sm">
                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-500 transition-colors bg-gray-50 hover:bg-gray-100">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Plant preview"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="w-12 h-12 text-gray-400 mb-3" />
                      <p className="text-sm text-gray-600 font-medium">Upload plant photo</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImageChange}
                      />
                </label>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h2>
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Plant Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., Monstera Deliciosa"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nickname (Optional)
                </label>
                <input
                  type="text"
                  name="nickname"
                  value={formData.nickname}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., My Monstera"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scientific Name
                </label>
                <input
                  type="text"
                  name="scientificName"
                  value={formData.scientificName}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., Monstera deliciosa"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Living room, Balcony, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">Select category</option>
                  <option value="succulent">Succulent</option>
                  <option value="tropical">Tropical</option>
                  <option value="flowering">Flowering</option>
                  <option value="fern">Fern</option>
                  <option value="herb">Herb</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Acquired
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    name="dateAcquired"
                    value={formData.dateAcquired}
                    onChange={handleChange}
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Care Requirements */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Care Requirements</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-600" />
                    Watering Frequency
                  </div>
                </label>
                <select
                  name="wateringFrequency"
                  value={formData.wateringFrequency}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">Select frequency</option>
                  <option value="1">💧💧💧 Daily (Very thirsty plants like Ferns)</option>
                  <option value="2">💧💧 Every 2 days (Tropical plants)</option>
                  <option value="3">💧💧 Every 3 days (Moderate needs)</option>
                  <option value="7">💧 Weekly (Most houseplants - Recommended)</option>
                  <option value="10">💧 Every 10 days (Low maintenance)</option>
                  <option value="14">💧 Bi-weekly (Succulents, ZZ Plant)</option>
                  <option value="21">💧 Every 3 weeks (Snake Plant, Cacti)</option>
                  <option value="30">💧 Monthly (Desert plants, Cacti)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  💡 Most houseplants: Weekly (7 days)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-600" />
                    Sunlight Requirements
                  </div>
                </label>
                <select
                  name="sunlight"
                  value={formData.sunlight}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">Select sunlight</option>
                  <option value="full-sun">☀️☀️☀️ Full Sun (6+ hours direct sun)</option>
                  <option value="partial-sun">☀️☀️ Partial Sun (4-6 hours)</option>
                  <option value="bright-indirect">☀️ Bright Indirect (Most popular)</option>
                  <option value="low-light">🌙 Low Light (North-facing windows)</option>
                  <option value="shade">🌑 Shade (Very low light)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  💡 Most houseplants: Bright Indirect
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <ThermometerSun className="w-4 h-4 text-red-600" />
                    Temperature Range
                  </div>
                </label>
                <select
                  name="temperature"
                  value={formData.temperature}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">Select temperature</option>
                  <option value="cool">❄️ Cool (10-15°C / 50-59°F)</option>
                  <option value="moderate">🌡️ Moderate (15-24°C / 59-75°F - Recommended)</option>
                  <option value="warm">🔥 Warm (24-30°C / 75-86°F)</option>
                  <option value="hot">🔥🔥 Hot (30°C+ / 86°F+)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  💡 Most houseplants: Moderate (room temp)
                </p>
              </div>
            </div>

            {/* Care Tips Section */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-sm font-semibold text-blue-900 mb-3">🌿 Quick Care Guide:</h3>
              <div className="space-y-3">
                {/* Watering Tips */}
                <div>
                  <p className="text-xs font-semibold text-blue-900 mb-1">💧 Watering Tips:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs text-blue-800">
                    <div>• <strong>Daily-3 days:</strong> Ferns, Peace Lily, Prayer Plant</div>
                    <div>• <strong>Weekly:</strong> Pothos, Monstera, Philodendron (Most common)</div>
                    <div>• <strong>Bi-weekly:</strong> Snake Plant, ZZ Plant, Succulents</div>
                    <div>• <strong>Monthly:</strong> Cacti, Desert plants (Very low maintenance)</div>
                  </div>
                </div>

                {/* Sunlight Tips */}
                <div>
                  <p className="text-xs font-semibold text-blue-900 mb-1">☀️ Light Requirements:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs text-blue-800">
                    <div>• <strong>Full Sun (6+ hrs):</strong> Succulents, Cacti, Herbs</div>
                    <div>• <strong>Partial Sun (4-6 hrs):</strong> Jade, Aloe Vera</div>
                    <div>• <strong>Bright Indirect:</strong> Monstera, Fiddle Leaf Fig (Popular)</div>
                    <div>• <strong>Low Light:</strong> Snake Plant, Pothos, ZZ Plant</div>
                  </div>
                </div>

                {/* Temperature Tips */}
                <div>
                  <p className="text-xs font-semibold text-blue-900 mb-1">🌡️ Temperature Guide:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs text-blue-800">
                    <div>• <strong>Warm (21-29°C):</strong> Tropical plants, Orchids</div>
                    <div>• <strong>Moderate (15-24°C):</strong> Most houseplants (Recommended)</div>
                    <div>• <strong>Cool (10-18°C):</strong> Succulents, Ferns, Ivy</div>
                    <div>• <strong>💡 Tip:</strong> Avoid sudden temperature changes!</div>
                  </div>
                </div>

                {/* Beginner Recommendations */}
                <div className="pt-2 border-t border-blue-200">
                  <p className="text-xs font-semibold text-blue-900 mb-1">🌱 Best for Beginners:</p>
                  <div className="text-xs text-blue-800">
                    <strong>Snake Plant, Pothos, ZZ Plant</strong> - Thrive on neglect, low light tolerant, weekly watering
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Notes</h2>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="input-field resize-none"
              rows="4"
              placeholder="Any special care instructions, observations, or notes about your plant..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Adding Plant...
                </>
              ) : (
                <>
                  <Leaf className="w-5 h-5" />
                  Add Plant
                </>
              )}
            </button>
          </div>
        </form>
      </main>

      {/* Plant Search Modal */}
      <PlantSearchModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onSelectPlant={handlePlantSelect}
      />
    </div>
  );
};

export default AddPlant;