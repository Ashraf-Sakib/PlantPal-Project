import React from 'react';
import { Droplets, Sun, ThermometerSun, Calendar } from 'lucide-react';

const PlantCard = ({ 
  name = "Snake Plant", 
  scientificName = "Sansevieria trifasciata",
  image = "https://images.unsplash.com/photo-1593482892290-f54927ae1bb4?w=400",
  waterFrequency = "Every 2 weeks",
  sunlight = "Low to bright indirect",
  temperature = "15-30°C",
  lastWatered = "3 days ago",
  healthStatus = "Healthy",
  onClick
}) => {
  const getStatusColor = (status) => {
    switch(status.toLowerCase()) {
      case 'healthy': return 'text-green-600 bg-green-50';
      case 'needs attention': return 'text-yellow-600 bg-yellow-50';
      case 'critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={image} 
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(healthStatus)}`}>
          {healthStatus}
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-800">{name}</h3>
        <p className="text-sm text-gray-500 italic mb-4">{scientificName}</p>
        
        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-600">
            <Droplets className="w-4 h-4 mr-2 text-blue-500" />
            <span className="font-medium mr-2">Water:</span>
            <span>{waterFrequency}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <Sun className="w-4 h-4 mr-2 text-yellow-500" />
            <span className="font-medium mr-2">Light:</span>
            <span>{sunlight}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <ThermometerSun className="w-4 h-4 mr-2 text-orange-500" />
            <span className="font-medium mr-2">Temp:</span>
            <span>{temperature}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600 pt-2 border-t mt-3">
            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
            <span className="font-medium mr-2">Last watered:</span>
            <span>{lastWatered}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlantCard;