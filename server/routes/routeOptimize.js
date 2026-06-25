const express = require('express');
const router = express.Router();
const Courier = require('../models/Courier');
const duties = require('../duties.json');
const { getDistance, calculateEmissions, getGreenAlternatives } = require('../utils/carbonUtils');

const fallbackDutyPercent = 10;
const defaultCourier = { name: 'Aramex', cost: 1050, delivery: '5 days' };

// Major global shipping hubs for route generation
const HUBS = [
  'Dubai', 'Singapore', 'Frankfurt', 'Hong Kong', 'Istanbul',
  'London', 'New York', 'Los Angeles', 'Rotterdam', 'Shanghai'
];

// Helper to calculate a route's cost, time, carbon, and breakdown
async function calcRoute(legs, product, productCost) {
  let totalCost = 0;
  let totalTime = 0;
  let totalCarbon = 0;
  let breakdown = [];
  let currentProductCost = Number(productCost);
  for (let i = 0; i < legs.length - 1; i++) {
    const origin = legs[i];
    const dest = legs[i + 1];
    // Duty
    let dutyPercent = fallbackDutyPercent;
    const dutyObj = duties.find(
      d => d.origin === origin && d.dest === dest && d.product === product
    );
    if (dutyObj) dutyPercent = dutyObj.duty;
    const dutyCost = (currentProductCost * dutyPercent) / 100;
    // Courier
    let courierDoc = await Courier.findOne({ origin, dest, product });
    if (!courierDoc) courierDoc = await Courier.findOne({ origin, dest });
    let shipping = null;
    if (courierDoc && courierDoc.couriers && courierDoc.couriers.length > 0) {
      shipping = courierDoc.couriers.reduce((a, b) => (a.cost < b.cost ? a : b));
    }
    if (!shipping) shipping = defaultCourier;
    const shippingCost = shipping ? shipping.cost : 0;
    // Time
    let timeDays = 5;
    if (shipping && shipping.delivery) {
      const match = shipping.delivery.match(/(\d+)/);
      if (match) timeDays = parseInt(match[1]);
    }
    // Carbon
    let carbonEmissions = null;
    let emissions = 0;
    try {
      const distance = getDistance(origin, dest);
      emissions = parseFloat(calculateEmissions(shipping.name, 1, distance));
      const greenAlternatives = getGreenAlternatives(origin, dest);
      carbonEmissions = {
        emissions,
        distance,
        weight: 1,
        courierName: shipping.name,
        greenAlternatives,
        unit: 'kg CO2'
      };
    } catch (error) {}
    breakdown.push({
      from: origin,
      to: dest,
      dutyPercent,
      dutyCost,
      shipping,
      shippingCost,
      timeDays,
      carbonEmissions,
      legTotal: currentProductCost + dutyCost + shippingCost
    });
    totalCost += dutyCost + shippingCost;
    totalTime += timeDays;
    totalCarbon += emissions;
  }
  totalCost += Number(productCost);
  return { totalCost, totalTime, totalCarbon, breakdown };
}

/**
 * POST /api/route-optimize/top
 * Body: { origin, destination, product, productCost }
 * Returns: top 3 route options (fastest, cheapest, greenest)
 */
router.post('/top', async (req, res) => {
  const { origin, destination, product, productCost } = req.body;
  if (!origin || !destination) {
    return res.status(400).json({ error: 'Origin and destination required.' });
  }
  // Generate possible routes
  const routes = [];
  // Direct
  routes.push([origin, destination]);
  // 1-stop
  for (const hub of HUBS) {
    if (hub !== origin && hub !== destination) {
      routes.push([origin, hub, destination]);
    }
  }
  // 2-stop
  for (let i = 0; i < HUBS.length; i++) {
    for (let j = 0; j < HUBS.length; j++) {
      const hub1 = HUBS[i];
      const hub2 = HUBS[j];
      if (hub1 !== hub2 && hub1 !== origin && hub2 !== destination && hub2 !== origin && hub1 !== destination) {
        routes.push([origin, hub1, hub2, destination]);
      }
    }
  }
  // Calculate all routes
  const results = [];
  for (const legs of routes) {
    try {
      const result = await calcRoute(legs, product, productCost);
      results.push({ ...result, legs });
    } catch (e) {}
  }
  // Score and select top 3 unique options
  // Fastest
  const fastest = results.reduce((a, b) => (!a || b.totalTime < a.totalTime ? b : a), null);
  // Cheapest
  const cheapest = results.reduce((a, b) => (!a || b.totalCost < a.totalCost ? b : a), null);
  // Greenest
  const greenest = results.reduce((a, b) => (!a || b.totalCarbon < a.totalCarbon ? b : a), null);
  // Ensure uniqueness
  const topRoutes = [];
  const seen = new Set();
  for (const r of [fastest, cheapest, greenest]) {
    if (r && !seen.has(r.legs.join('>'))) {
      topRoutes.push(r);
      seen.add(r.legs.join('>'));
    }
  }
  // Fill up to 3 if needed
  for (const r of results) {
    if (topRoutes.length >= 3) break;
    if (!seen.has(r.legs.join('>'))) {
      topRoutes.push(r);
      seen.add(r.legs.join('>'));
    }
  }
  res.json({ routes: topRoutes });
});

/**
 * POST /api/route-optimize
 * Body: { legs: [country1, country2, ...], product, productCost, weight }
 * Returns: totalCost, totalTime, breakdown (array of legs)
 */
router.post('/', async (req, res) => {
  const { legs, product, productCost, weight } = req.body;
  if (!legs || legs.length < 2) {
    return res.status(400).json({ error: 'At least two countries required in legs.' });
  }
  let totalCost = 0;
  let totalTime = 0;
  let breakdown = [];
  let currentProductCost = Number(productCost);
  for (let i = 0; i < legs.length - 1; i++) {
    const origin = legs[i];
    const dest = legs[i + 1];
    // Duty: try to find in duties.json, else fallback
    let dutyPercent = fallbackDutyPercent;
    const dutyObj = duties.find(
      d => d.origin === origin && d.dest === dest && d.product === product
    );
    if (dutyObj) dutyPercent = dutyObj.duty;
    const dutyCost = (currentProductCost * dutyPercent) / 100;
    // Courier: fetch from MongoDB
    let courierDoc = await Courier.findOne({ origin, dest, product });
    if (!courierDoc) courierDoc = await Courier.findOne({ origin, dest });
    let shipping = null;
    if (courierDoc && courierDoc.couriers && courierDoc.couriers.length > 0) {
      shipping = courierDoc.couriers.reduce((a, b) => (a.cost < b.cost ? a : b));
    }
    if (!shipping) shipping = defaultCourier;
    const shippingCost = shipping ? shipping.cost : 0;
    // Estimate delivery time in days (parse from string like '5 days')
    let timeDays = 5;
    if (shipping && shipping.delivery) {
      const match = shipping.delivery.match(/(\d+)/);
      if (match) timeDays = parseInt(match[1]);
    }
    // Carbon emissions (optional)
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
    } catch (error) {}
    // Add to breakdown
    breakdown.push({
      from: origin,
      to: dest,
      dutyPercent,
      dutyCost,
      shipping,
      shippingCost,
      timeDays,
      carbonEmissions,
      legTotal: currentProductCost + dutyCost + shippingCost
    });
    // For next leg, assume product cost stays the same (or you can add duty/shipping if you want cumulative)
    totalCost += dutyCost + shippingCost;
    totalTime += timeDays;
  }
  // Add initial product cost to total
  totalCost += Number(productCost);
  res.json({ totalCost, totalTime, breakdown });
});

module.exports = router; 