// Distance data (simplified - in real app, use a distance API)
const getDistance = (origin, dest) => {
  // Simplified distance calculation - in production, use Google Maps API or similar
  const distances = {
    'China-Germany': 8000,
    'USA-India': 12000,
    'India-UK': 7000,
    'China-USA': 11000,
    'Germany-USA': 7000,
    'UK-USA': 6000,
    'China-UK': 8000,
    'Germany-India': 6000
  };
  
  const key = `${origin}-${dest}`;
  return distances[key] || 5000; // Default distance
};

// Calculate carbon emissions for a shipment
const calculateEmissions = (courierName, weight, distance) => {
  // Default emission factors (kg CO2 per kg per km)
  const emissionFactors = {
    'DHL': 0.0008, // Air freight
    'FedEx': 0.0009, // Air freight
    'BlueDart': 0.0006, // Mixed mode
    'Aramex': 0.0007, // Air freight
    'UPS': 0.0008, // Air freight
    'GreenDHL': 0.0004, // Green option
    'EcoFedEx': 0.0005, // Green option
    'SeaFreight': 0.0002, // Sea freight (greenest)
    'RailFreight': 0.0003, // Rail freight (green)
    'ElectricDelivery': 0.0001 // Electric vehicles (greenest)
  };
  
  const factor = emissionFactors[courierName] || 0.0008;
  return (factor * weight * distance).toFixed(2);
};

// Get green alternatives for a route
const getGreenAlternatives = (origin, dest) => {
  const alternatives = [
    {
      name: 'SeaFreight',
      cost: 800,
      delivery: '15-20 days',
      emissionFactor: 0.0002,
      isGreen: true,
      description: 'Ocean freight - lowest carbon footprint'
    },
    {
      name: 'RailFreight',
      cost: 900,
      delivery: '10-12 days',
      emissionFactor: 0.0003,
      isGreen: true,
      description: 'Rail transport - sustainable option'
    },
    {
      name: 'GreenDHL',
      cost: 1200,
      delivery: '6-8 days',
      emissionFactor: 0.0004,
      isGreen: true,
      description: 'DHL Green - carbon-neutral shipping'
    },
    {
      name: 'ElectricDelivery',
      cost: 950,
      delivery: '8-10 days',
      emissionFactor: 0.0001,
      isGreen: true,
      description: 'Electric vehicle delivery - ultra green'
    }
  ];
  
  return alternatives;
};

module.exports = {
  getDistance,
  calculateEmissions,
  getGreenAlternatives
}; 