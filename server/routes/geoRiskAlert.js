const express = require('express');
const router = express.Router();
const Country = require('../models/Country');

/**
 * GET /api/geo-risk-alert?country=CountryName
 * Returns disasterAlerts array from the Country collection for the given country (case-insensitive)
 */
router.get('/', async (req, res) => {
  const country = req.query.country;
  if (!country) {
    return res.status(400).json({ error: 'Country parameter is required.' });
  }
  try {
    // Case-insensitive search for country name
    const countryDoc = await Country.findOne({ name: { $regex: `^${country}$`, $options: 'i' } });
    const alerts = countryDoc && countryDoc.disasterAlerts ? countryDoc.disasterAlerts : [];
    return res.json({ alerts });
  } catch (err) {
    console.error('Geo-Risk Alert DB error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch geo-risk alerts.' });
  }
});

module.exports = router; 