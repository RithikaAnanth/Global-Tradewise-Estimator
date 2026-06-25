require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();

app.use(cors());
app.use(express.json());

const taxRoutes = require('./routes/tax');
const courierRoutes = require('./routes/couriers');
const estimateRoutes = require('./routes/estimate');
const productsRoutes = require('./routes/products');
const categoriesRoutes = require('./routes/categories');
const brandProductsRoutes = require('./routes/brandProducts');
const countriesRoutes = require('./routes/countries');
const tariffRoutes = require('./routes/tariff');
const carbonRoutes = require('./routes/carbon');
const geoRiskAlertRoutes = require('./routes/geoRiskAlert');
const routeOptimizeRoutes = require('./routes/routeOptimize');

app.get('/', (req, res) => {
  res.send('TradeWise API is running');
});

app.use('/api/tax', taxRoutes);
app.use('/api/couriers', courierRoutes);
app.use('/api/estimate', estimateRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/brand-products', brandProductsRoutes);
app.use('/api/countries', countriesRoutes);
app.use('/api/tariff', tariffRoutes);
app.use('/api/carbon', carbonRoutes);
app.use('/api/geo-risk-alert', geoRiskAlertRoutes);
app.use('/api/route-optimize', routeOptimizeRoutes);

// Try to connect to MongoDB, but don't fail if it's not available
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tradewise';

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.log('MongoDB not available, using static data...');
    console.log('Server will work with fallback data');
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 