const express = require('express');
const router = express.Router();
const duties = require('../duties.json');

router.get('/', (req, res) => {
  const { origin, dest, product } = req.query;
  const found = duties.find(
    d => d.origin === origin && d.dest === dest && d.product === product
  );
  if (found) {
    res.json({ duty: found.duty });
  } else {
    res.json({ duty: 0 });
  }
});

module.exports = router; 