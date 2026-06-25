const express = require('express');
const router = express.Router();
const CarbonEmission = require('../models/CarbonEmissions');
const { getDistance, calculateEmissions, getGreenAlternatives } = require('../utils/carbonUtils');

// GET /api/carbon/calculate
router.get('/calculate', async (req, res) => {
  try {
    const { origin, dest, courierName, weight = 1 } = req.query;
    
    if (!origin || !dest || !courierName) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    const distance = getDistance(origin, dest);
    const emissions = calculateEmissions(courierName, weight, distance);
    const greenAlternatives = getGreenAlternatives(origin, dest);
    
    res.json({
      emissions: parseFloat(emissions),
      distance,
      weight,
      courierName,
      greenAlternatives,
      unit: 'kg CO2'
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/carbon/alternatives
router.get('/alternatives', async (req, res) => {
  try {
    const { origin, dest } = req.query;
    
    if (!origin || !dest) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    const greenAlternatives = getGreenAlternatives(origin, dest);
    
    res.json({
      alternatives: greenAlternatives
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 