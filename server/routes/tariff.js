const express = require('express');
const axios = require('axios');
const router = express.Router();

// GET /api/tariff?reporter=USA&partner=IND&hs6=010110&year=2024&cif=1000
router.get('/', async (req, res) => {
  const { reporter, partner, hs6, year, cif } = req.query;
  if (!reporter || !partner || !hs6 || !year || !cif) {
    return res.status(400).json({ error: 'Missing required query parameters.' });
  }
  try {
    const url = `https://wits.worldbank.org/API/V1/SDMX/V21/datasource/TRN/reporter/${reporter}/partner/${partner}/product/${hs6}/year/${year}/datatype/reported?format=JSON`;
    const response = await axios.get(url);
    // Parse the first available tariff rate
    let rate = null;
    if (response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
      // Try to find a non-null rate
      for (const item of response.data.data) {
        if (item.value !== null && !isNaN(item.value)) {
          rate = parseFloat(item.value);
          break;
        }
      }
    }
    if (rate === null) {
      return res.status(404).json({ error: 'No tariff rate found.' });
    }
    const dutyAmount = (parseFloat(cif) * rate) / 100;
    res.json({ rate, dutyAmount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tariff data.' });
  }
});

module.exports = router; 