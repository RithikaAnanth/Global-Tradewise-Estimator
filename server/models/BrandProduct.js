const mongoose = require('mongoose');

const brandProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  brand: { type: String, required: true },
  country: { type: String },
  cost: { type: Number, required: true }
});

module.exports = mongoose.model('BrandProduct', brandProductSchema); 