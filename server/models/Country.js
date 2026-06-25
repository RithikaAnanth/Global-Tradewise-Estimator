const mongoose = require('mongoose');

const disasterAlertSchema = new mongoose.Schema({
  name: String,
  date: String,
  status: String
}, { _id: false });

const countrySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  disasterAlerts: { type: [disasterAlertSchema], default: [] }
});

module.exports = mongoose.model('Country', countrySchema); 