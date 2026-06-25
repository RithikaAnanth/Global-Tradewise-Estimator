const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET /api/products?country=...&category=...
router.get('/', async (req, res) => {
  const { country, category } = req.query;
  try {
    const products = await Product.find({ country, category });
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 