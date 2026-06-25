const express = require('express');
const router = express.Router();
const Country = require('../models/Country');

// GET /api/countries
router.get('/', async (req, res) => {
  try {
    const countries = await Country.find({});
    res.json({ countries });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 