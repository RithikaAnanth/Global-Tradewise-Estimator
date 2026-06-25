const express = require('express');
const router = express.Router();
const BrandProduct = require('../models/BrandProduct');

// GET /api/brand-products?category=...&brand=...&name=...
router.get('/', async (req, res) => {
  const { category, brand, name } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (name) filter.name = name;
  try {
    const products = await BrandProduct.find(filter);
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 