const express = require('express');
const router = express.Router();
const Courier = require('../models/Courier');

// Default fallback couriers
const defaultCouriers = [
  { name: 'DHL', cost: 1000, delivery: '5 days' },
  { name: 'FedEx', cost: 1100, delivery: '6 days' },
  { name: 'BlueDart', cost: 950, delivery: '7 days' },
  { name: 'Aramex', cost: 1050, delivery: '5 days' }
];

router.get('/', async (req, res) => {
  const { origin, dest, product } = req.query;
  let found = await Courier.findOne({ origin, dest, product });
  if (!found) {
    found = await Courier.findOne({ origin, dest });
  }
  if (found) {
    res.json({ couriers: found.couriers });
  } else {
    res.json({ couriers: defaultCouriers });
  }
});

module.exports = router; 