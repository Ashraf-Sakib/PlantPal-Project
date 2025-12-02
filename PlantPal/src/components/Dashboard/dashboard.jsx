import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dashboardService } from '../../services/dashboard';
import { 
  Leaf, 
  Droplets, 
  Sun, 
  AlertCircle, 
  Plus,
  LogOut,
  Menu,
  X
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    totalPlants: 0,
    needsWatering: 0,
    wateredToday: 0,
  });
  const [recentPlants, setRecentPlants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);
        const statsData = await dashboardService.getStats(user.id);

        if (statsData.success) {
          setStats({
            totalPlants: statsData.data.totalPlants,
            needsWatering: statsData.data.needsWatering,
            wateredToday: statsData.data.wateredToday
          });
          setRecentPlants(statsData.data.recentPlants || []);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData()
  }, [user]);

  const formatLastWatered = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const watered = new Date(date);
    const diffInDays = Math.floor((now - watered) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg shadow-lg sticky top-0 z-50 border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-2 rounded-xl shadow-lg">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Plant Pal</h1>
                <p className="text-sm text-gray-500">Welcome back, {user?.fullName || user?.username}! 👋</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 text-gray-600 hover:text-gray-800 px-4 py-2 rounded-lg hover:bg-green-50 transition-all duration-300 font-medium"
                aria-label="Logout"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>

              <button
                className="sm:hidden p-2 hover:bg-gray-100 rounded-lg"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label={sidebarOpen ? "Close menu" : "Open menu"}
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {sidebarOpen && (
        <div className="sm:hidden bg-white border-b shadow-lg">
          <div className="px-4 py-3 space-y-2">
            <button
              onClick={() => {
                navigate('/library');
                setSidebarOpen(false);
              }}
              className="w-full flex items-center gap-2 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100"
            >
              <Leaf className="w-5 h-5" />
              Plant Library
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium">Total Plants</p>
                    <p className="text-4xl font-bold mt-2">{stats.totalPlants}</p>
                    <p className="text-green-100 text-xs mt-1">in your garden</p>
                  </div>
                  <div className="bg-white/20 p-4 rounded-xl group-hover:bg-white/30 transition-all duration-300">
                    <Leaf className="w-10 h-10" />
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-amber-500 to-orange-600 text-white hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-amber-100 text-sm font-medium">Needs Watering</p>
                    <p className="text-4xl font-bold mt-2">{stats.needsWatering}</p>
                    <p className="text-amber-100 text-xs mt-1">plants thirsty</p>
                  </div>
                  <div className="bg-white/20 p-4 rounded-xl group-hover:bg-white/30 transition-all duration-300 group-hover:animate-pulse-glow">
                    <Droplets className="w-10 h-10" />
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-emerald-500 to-teal-600 text-white hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-emerald-100 text-sm font-medium">Watered Today</p>
                    <p className="text-4xl font-bold mt-2">{stats.wateredToday}</p>
                    <p className="text-emerald-100 text-xs mt-1">plants happy 💧</p>
                  </div>
                  <div className="bg-white/20 p-4 rounded-xl group-hover:bg-white/30 transition-all duration-300">
                    <Droplets className="w-10 h-10" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Plants */}
              <div className="lg:col-span-2">
                <div className="card">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Recent Plants</h2>
                    <button
                      onClick={() => navigate('/library')}
                      className="text-green-600 hover:text-green-700 text-sm font-medium"
                    >
                      View All →
                    </button>
                  </div>
                  
                  {recentPlants.length === 0 ? (
                    <div className="text-center py-8">
                      <Leaf className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No plants yet. Add your first plant!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentPlants.map((userPlant) => (
                        <div
                          key={userPlant.id}
                          className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => navigate('/library')}
                        >
                          <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                            {userPlant.plant?.imageUrl ? (
                              <img 
                                src={userPlant.plant.imageUrl} 
                                alt={userPlant.nickname || userPlant.plant?.name}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <Leaf className="w-6 h-6 text-green-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-800">
                              {userPlant.nickname || userPlant.plant?.name || 'Unknown Plant'}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Last watered: {formatLastWatered(userPlant.lastWatered)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Watering Reminders */}
              <div>
                <div className="card">
                  <h2 className="text-xl font-bold text-gray-800 mb-6">Watering Reminders</h2>
                  
                  {stats.needsWatering === 0 ? (
                    <div className="text-center py-8">
                      <Droplets className="w-12 h-12 text-green-300 mx-auto mb-3" />
                      <p className="text-gray-500">All plants are watered!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-4 rounded-lg border-l-4 bg-blue-50 border-blue-500">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 mt-0.5 text-blue-600" />
                          <div className="flex-1">
                            <p className="font-semibold text-gray-800 text-sm">
                              {stats.needsWatering} {stats.needsWatering === 1 ? 'plant needs' : 'plants need'} watering
                            </p>
                            <p className="text-xs text-gray-600 mt-1">Check your plant library</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-green-800">
                      <span className="font-semibold">Tip:</span> Regular watering keeps your plants healthy and thriving!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <button
                onClick={() => navigate('/add-plant')}
                className="card hover:shadow-2xl transition-all duration-300 transform hover:scale-105 group border-2 border-transparent hover:border-green-500"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-6 rounded-2xl group-hover:from-green-200 group-hover:to-emerald-200 transition-all duration-300 group-hover:shadow-lg">
                    <Plus className="w-10 h-10 text-green-600 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <h3 className="mt-4 font-bold text-gray-800 text-lg">Add New Plant</h3>
                  <p className="mt-2 text-sm text-gray-500">Track a new plant in your collection</p>
                  <div className="mt-3 text-xs text-green-600 font-semibold">Click to add →</div>
                </div>
              </button>

              <button
                onClick={() => navigate('/library')}
                className="card hover:shadow-2xl transition-all duration-300 transform hover:scale-105 group border-2 border-transparent hover:border-blue-500"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="bg-gradient-to-br from-blue-100 to-cyan-100 p-6 rounded-2xl group-hover:from-blue-200 group-hover:to-cyan-200 transition-all duration-300 group-hover:shadow-lg">
                    <Leaf className="w-10 h-10 text-blue-600 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <h3 className="mt-4 font-bold text-gray-800 text-lg">Browse Library</h3>
                  <p className="mt-2 text-sm text-gray-500">Explore all your plants</p>
                  <div className="mt-3 text-xs text-blue-600 font-semibold">View collection →</div>
                </div>
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;