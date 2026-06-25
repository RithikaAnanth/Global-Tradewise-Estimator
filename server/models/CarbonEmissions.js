const mongoose = require('mongoose');

const carbonEmissionSchema = new mongoose.Schema({
  courierName: { type: String, required: true },
  emissionFactor: { type: Number, required: true }, // kg CO2 per kg per km
  transportMode: { type: String, required: true }, // air, sea, land
  isGreen: { type: Boolean, default: false }, // indicates if it's a green option
  description: { type: String, default: '' } // description of green initiatives
});

module.exports = mongoose.model('CarbonEmission', carbonEmissionSchema); 