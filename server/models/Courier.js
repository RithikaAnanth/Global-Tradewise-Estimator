const mongoose = require('mongoose');

const courierOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  cost: { type: Number, required: true },
  delivery: { type: String, required: true }
}, { _id: false });

const courierSchema = new mongoose.Schema({
  origin: { type: String, required: true },
  dest: { type: String, required: true },
  product: { type: String, required: true },
  couriers: [courierOptionSchema]
});

module.exports = mongoose.model('Courier', courierSchema); 