const express = require('express');
const router = express.Router();
const Courier = require('../models/Courier');
const BrandProduct = require('../models/BrandProduct');
const duties = require('../duties.json');

// Import carbon calculation functions
const { getDistance, calculateEmissions, getGreenAlternatives } = require('../utils/carbonUtils');

// Fallback duty percent if not found
const fallbackDutyPercent = 10;

const getRandomDuty = () => Math.floor(Math.random() * 16) + 5; // 5% to 20%

const defaultCourier = { name: 'Aramex', cost: 1050, delivery: '5 days' };

router.post('/', async (req, res) => {
  const { origin, dest, product, productCost, courierName } = req.body;

  // Duty: try to find in duties.json, else fallback to 10%
  let dutyPercent = fallbackDutyPercent;
  const dutyObj = duties.find(
    d => d.origin === origin && d.dest === dest && d.product === product
  );
  if (dutyObj) {
    dutyPercent = dutyObj.duty;
  }
  let dutyCost = (productCost * dutyPercent) / 100;

  // Courier: fetch from MongoDB
  let courierDoc = await Courier.findOne({ origin, dest, product });
  if (!courierDoc) {
    courierDoc = await Courier.findOne({ origin, dest });
  }
  let shipping = null;
  if (courierDoc && courierDoc.couriers) {
    // Always use the selected courier if it exists
    shipping = courierDoc.couriers.find(c => c.name === courierName);
    // Fallback to first available if not found
    if (!shipping && courierDoc.couriers.length > 0) shipping = courierDoc.couriers[0];
  }
  if (!shipping) shipping = defaultCourier;
  const shippingCost = shipping ? shipping.cost : 0;

  const total = Number(productCost) + dutyCost + shippingCost;

  // Calculate carbon emissions
  let carbonEmissions = null;
  try {
    const distance = getDistance(origin, dest);
    const emissions = calculateEmissions(shipping.name, 1, distance);
    const greenAlternatives = getGreenAlternatives(origin, dest);
    
    carbonEmissions = {
      emissions: parseFloat(emissions),
      distance,
      weight: 1,
      courierName: shipping.name,
      greenAlternatives,
      unit: 'kg CO2'
    };
  } catch (error) {
    console.log('Carbon calculation failed:', error.message);
  }

  res.json({
    dutyPercent,
    dutyCost,
    shipping,
    total,
    carbonEmissions
  });
});

// Suggestion route: GET /api/suggestions?product=...&dest=...&productCost=...&origin=...
router.get('/suggestions', async (req, res) => {
  const { product, dest, productCost, origin: userOrigin } = req.query;
  if (!product || !dest) {
    return res.status(400).json({ error: 'Missing product or dest' });
  }
  // Find all possible origins for this product, EXCLUDING the user's chosen origin
  const allOrigins = await BrandProduct.find({ name: product }).distinct('country');
  const origins = allOrigins.filter(o => !userOrigin || o !== userOrigin);
  const suggestions = [];
  for (const origin of origins) {
    // Always get product cost for this origin from DB
    const prodDoc = await BrandProduct.findOne({ name: product, country: origin });
    const cost = prodDoc ? prodDoc.cost : Number(productCost);
    // Duty
    let dutyPercent = fallbackDutyPercent;
    const dutyObj = duties.find(
      d => d.origin === origin && d.dest === dest && d.product === product
    );
    if (dutyObj) dutyPercent = dutyObj.duty;
    const dutyCost = (cost * dutyPercent) / 100;
    // Courier
    let courierDoc = await Courier.findOne({ origin, dest, product });
    if (!courierDoc) courierDoc = await Courier.findOne({ origin, dest });
    let bestCourier = null;
    if (courierDoc && courierDoc.couriers && courierDoc.couriers.length > 0) {
      bestCourier = courierDoc.couriers.reduce((a, b) => (a.cost < b.cost ? a : b));
    }
    if (!bestCourier) bestCourier = defaultCourier;
    const shippingCost = bestCourier ? bestCourier.cost : 0;
    const total = Number(cost) + dutyCost + shippingCost;
    suggestions.push({
      origin,
      productCost: cost,
      dutyPercent,
      dutyCost,
      shipping: bestCourier,
      total
    });
  }
  // Sort by total cost ascending
  suggestions.sort((a, b) => a.total - b.total);
  res.json({ suggestions });
});

module.exports = router; 