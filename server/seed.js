require('dotenv').config();
console.log('MONGODB_URI:', process.env.MONGODB_URI); // Debug: Check if .env is loaded
const mongoose = require('mongoose');
const Category = require('./models/Category');
const BrandProduct = require('./models/BrandProduct');
const Country = require('./models/Country');
const Courier = require('./models/Courier');
const CarbonEmission = require('./models/CarbonEmissions');
const fs = require('fs');

const categories = [
  'Electronics', 'Clothing', 'Furniture', 'Automobiles', 'Food & Beverages', 'Pharmaceuticals', 'Toys', 'Watches', 'Cosmetics', 'Sports Equipment', 'Books', 'Jewelry', 'Footwear', 'Home Appliances', 'Garden Supplies', 'Medical Devices', 'Construction Materials', 'Art Supplies', 'Bicycles', 'Luggage', 'Optical Goods', 'Cleaning Supplies', 'Baby Products', 'Office Equipment', 'Energy Equipment', 'Agricultural Products', 'Handicrafts', 'Tools', 'Petroleum Products', 'Software', 'Hardware', 'Telecommunications', 'Aerospace', 'Marine Equipment', 'Mining Equipment', 'Security Equipment', 'Packaging', 'Printing', 'Recycling', 'Other'
];

const brandProducts = [
  // Electronics
  ...['Apple', 'Samsung', 'Sony', 'Lenovo', 'Google'].flatMap(brand => [
    { name: `${brand} Flagship Phone`, category: 'Electronics', brand, country: 'USA' },
    { name: `${brand} Tablet Pro`, category: 'Electronics', brand, country: 'USA' },
    { name: `${brand} Laptop X`, category: 'Electronics', brand, country: 'USA' },
    { name: `${brand} Smartwatch`, category: 'Electronics', brand, country: 'USA' },
    { name: `${brand} Wireless Earbuds`, category: 'Electronics', brand, country: 'USA' },
    { name: `${brand} 4K TV`, category: 'Electronics', brand, country: 'USA' },
  ]),
  // Clothing
  ...['Nike', 'Adidas', 'H&M', "Levi's", 'Ralph Lauren'].flatMap(brand => [
    { name: `${brand} T-shirt`, category: 'Clothing', brand, country: 'USA' },
    { name: `${brand} Jeans`, category: 'Clothing', brand, country: 'USA' },
    { name: `${brand} Jacket`, category: 'Clothing', brand, country: 'USA' },
    { name: `${brand} Shorts`, category: 'Clothing', brand, country: 'USA' },
    { name: `${brand} Hoodie`, category: 'Clothing', brand, country: 'USA' },
    { name: `${brand} Cap`, category: 'Clothing', brand, country: 'USA' },
  ]),
  // Furniture
  ...['IKEA', 'Ashley', 'Wayfair', 'La-Z-Boy', 'Steelcase'].flatMap(brand => [
    { name: `${brand} Sofa`, category: 'Furniture', brand, country: 'Sweden' },
    { name: `${brand} Dining Table`, category: 'Furniture', brand, country: 'Sweden' },
    { name: `${brand} Bed`, category: 'Furniture', brand, country: 'Sweden' },
    { name: `${brand} Chair`, category: 'Furniture', brand, country: 'Sweden' },
    { name: `${brand} Bookshelf`, category: 'Furniture', brand, country: 'Sweden' },
    { name: `${brand} Wardrobe`, category: 'Furniture', brand, country: 'Sweden' },
  ]),
  // Automobiles
  ...['Tesla', 'Toyota', 'Honda', 'BMW', 'Mercedes-Benz'].flatMap(brand => [
    { name: `${brand} Sedan`, category: 'Automobiles', brand, country: 'Germany' },
    { name: `${brand} SUV`, category: 'Automobiles', brand, country: 'Germany' },
    { name: `${brand} Hatchback`, category: 'Automobiles', brand, country: 'Germany' },
    { name: `${brand} Coupe`, category: 'Automobiles', brand, country: 'Germany' },
    { name: `${brand} Convertible`, category: 'Automobiles', brand, country: 'Germany' },
    { name: `${brand} Pickup Truck`, category: 'Automobiles', brand, country: 'Germany' },
  ]),
  // Food & Beverages
  ...['Nestle', 'PepsiCo', 'Coca-Cola', 'Kraft Heinz', 'Unilever'].flatMap(brand => [
    { name: `${brand} Chocolate Bar`, category: 'Food & Beverages', brand, country: 'Switzerland' },
    { name: `${brand} Soda`, category: 'Food & Beverages', brand, country: 'Switzerland' },
    { name: `${brand} Chips`, category: 'Food & Beverages', brand, country: 'Switzerland' },
    { name: `${brand} Juice`, category: 'Food & Beverages', brand, country: 'Switzerland' },
    { name: `${brand} Instant Noodles`, category: 'Food & Beverages', brand, country: 'Switzerland' },
    { name: `${brand} Tea`, category: 'Food & Beverages', brand, country: 'Switzerland' },
  ]),
  // Pharmaceuticals
  ...['Pfizer', 'GSK', 'Bayer', 'Novartis', 'Sanofi'].flatMap(brand => [
    { name: `${brand} Painkiller`, category: 'Pharmaceuticals', brand, country: 'USA' },
    { name: `${brand} Antibiotic`, category: 'Pharmaceuticals', brand, country: 'USA' },
    { name: `${brand} Vaccine`, category: 'Pharmaceuticals', brand, country: 'USA' },
    { name: `${brand} Allergy Tablet`, category: 'Pharmaceuticals', brand, country: 'USA' },
    { name: `${brand} Cough Syrup`, category: 'Pharmaceuticals', brand, country: 'USA' },
    { name: `${brand} Vitamin Supplement`, category: 'Pharmaceuticals', brand, country: 'USA' },
  ]),
  // Toys
  ...['LEGO', 'Mattel', 'Hasbro', 'Fisher-Price', 'Bandai'].flatMap(brand => [
    { name: `${brand} Building Blocks`, category: 'Toys', brand, country: 'Denmark' },
    { name: `${brand} Doll`, category: 'Toys', brand, country: 'Denmark' },
    { name: `${brand} Action Figure`, category: 'Toys', brand, country: 'Denmark' },
    { name: `${brand} Puzzle`, category: 'Toys', brand, country: 'Denmark' },
    { name: `${brand} Board Game`, category: 'Toys', brand, country: 'Denmark' },
    { name: `${brand} Car Toy`, category: 'Toys', brand, country: 'Denmark' },
  ]),
  // Watches
  ...['Rolex', 'Omega', 'Casio', 'Fossil', 'Seiko'].flatMap(brand => [
    { name: `${brand} Classic Watch`, category: 'Watches', brand, country: 'Switzerland' },
    { name: `${brand} Sports Watch`, category: 'Watches', brand, country: 'Switzerland' },
    { name: `${brand} Digital Watch`, category: 'Watches', brand, country: 'Switzerland' },
    { name: `${brand} Chronograph`, category: 'Watches', brand, country: 'Switzerland' },
    { name: `${brand} Dress Watch`, category: 'Watches', brand, country: 'Switzerland' },
    { name: `${brand} Dive Watch`, category: 'Watches', brand, country: 'Switzerland' },
  ]),
  // Cosmetics
  ...["L'Oreal", 'Chanel', 'Maybelline', 'Revlon', 'Dior'].flatMap(brand => [
    { name: `${brand} Lipstick`, category: 'Cosmetics', brand, country: 'France' },
    { name: `${brand} Foundation`, category: 'Cosmetics', brand, country: 'France' },
    { name: `${brand} Mascara`, category: 'Cosmetics', brand, country: 'France' },
    { name: `${brand} Perfume`, category: 'Cosmetics', brand, country: 'France' },
    { name: `${brand} Compact`, category: 'Cosmetics', brand, country: 'France' },
    { name: `${brand} Eyeliner`, category: 'Cosmetics', brand, country: 'France' },
  ]),
  // Sports Equipment
  ...['Adidas', 'Nike', 'Puma', 'Wilson', 'Yonex'].flatMap(brand => [
    { name: `${brand} Soccer Ball`, category: 'Sports Equipment', brand, country: 'Germany' },
    { name: `${brand} Tennis Racket`, category: 'Sports Equipment', brand, country: 'Germany' },
    { name: `${brand} Basketball`, category: 'Sports Equipment', brand, country: 'Germany' },
    { name: `${brand} Cricket Bat`, category: 'Sports Equipment', brand, country: 'Germany' },
    { name: `${brand} Badminton Racket`, category: 'Sports Equipment', brand, country: 'Germany' },
    { name: `${brand} Running Shoes`, category: 'Sports Equipment', brand, country: 'Germany' },
  ]),
  // Add more BrandProduct entries for PepsiCo Chips from multiple countries
  { name: 'PepsiCo Chips', category: 'Food & Beverages', brand: 'PepsiCo', country: 'USA', cost: 150 },
  { name: 'PepsiCo Chips', category: 'Food & Beverages', brand: 'PepsiCo', country: 'Germany', cost: 180 },
  { name: 'PepsiCo Chips', category: 'Food & Beverages', brand: 'PepsiCo', country: 'China', cost: 160 }
];

const extraBrandProducts = [
  // Books
  ...['Penguin', 'HarperCollins', 'Simon & Schuster', 'Macmillan', 'Hachette'].flatMap(brand => [
    { name: `${brand} Bestseller Novel`, category: 'Books', brand, country: 'UK' },
    { name: `${brand} Science Book`, category: 'Books', brand, country: 'UK' },
    { name: `${brand} Children Book`, category: 'Books', brand, country: 'UK' },
    { name: `${brand} Mystery Book`, category: 'Books', brand, country: 'UK' },
    { name: `${brand} Romance Book`, category: 'Books', brand, country: 'UK' },
    { name: `${brand} History Book`, category: 'Books', brand, country: 'UK' },
  ]),
  // Jewelry
  ...['Tiffany', 'Cartier', 'Swarovski', 'Pandora', 'Bvlgari'].flatMap(brand => [
    { name: `${brand} Diamond Ring`, category: 'Jewelry', brand, country: 'France' },
    { name: `${brand} Gold Necklace`, category: 'Jewelry', brand, country: 'France' },
    { name: `${brand} Silver Bracelet`, category: 'Jewelry', brand, country: 'France' },
    { name: `${brand} Pearl Earrings`, category: 'Jewelry', brand, country: 'France' },
    { name: `${brand} Brooch`, category: 'Jewelry', brand, country: 'France' },
    { name: `${brand} Pendant`, category: 'Jewelry', brand, country: 'France' },
  ]),
  // Footwear
  ...['Nike', 'Adidas', 'Puma', 'Reebok', 'Skechers'].flatMap(brand => [
    { name: `${brand} Running Shoes`, category: 'Footwear', brand, country: 'USA' },
    { name: `${brand} Sneakers`, category: 'Footwear', brand, country: 'USA' },
    { name: `${brand} Sandals`, category: 'Footwear', brand, country: 'USA' },
    { name: `${brand} Boots`, category: 'Footwear', brand, country: 'USA' },
    { name: `${brand} Flip Flops`, category: 'Footwear', brand, country: 'USA' },
    { name: `${brand} Loafers`, category: 'Footwear', brand, country: 'USA' },
  ]),
  // Home Appliances
  ...['LG', 'Whirlpool', 'Bosch', 'GE', 'Panasonic'].flatMap(brand => [
    { name: `${brand} Refrigerator`, category: 'Home Appliances', brand, country: 'Germany' },
    { name: `${brand} Washing Machine`, category: 'Home Appliances', brand, country: 'Germany' },
    { name: `${brand} Microwave`, category: 'Home Appliances', brand, country: 'Germany' },
    { name: `${brand} Dishwasher`, category: 'Home Appliances', brand, country: 'Germany' },
    { name: `${brand} Air Conditioner`, category: 'Home Appliances', brand, country: 'Germany' },
    { name: `${brand} Vacuum Cleaner`, category: 'Home Appliances', brand, country: 'Germany' },
  ]),
  // Add more as needed for demo
];

const countryNames = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia (Czech Republic)", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini (fmr. 'Swaziland')", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Holy See", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar (formerly Burma)", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine State", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States of America", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

const countryCurrency = {
  USA: 'USD',
  UK: 'GBP',
  Germany: 'EUR',
  France: 'EUR',
  Japan: 'JPY',
  China: 'CNY',
  India: 'INR',
  "South Korea": 'KRW',
  Sweden: 'SEK',
  Switzerland: 'CHF',
  Denmark: 'DKK',
  Italy: 'EUR',
  Canada: 'CAD',
  Australia: 'AUD',
  Russia: 'RUB',
  Brazil: 'BRL',
  Mexico: 'MXN',
  Spain: 'EUR',
  Netherlands: 'EUR',
  Singapore: 'SGD',
  UAE: 'AED',
  "United States of America": 'USD',
  "United Kingdom": 'GBP',
  "Saudi Arabia": 'SAR',
  "South Africa": 'ZAR',
  Turkey: 'TRY'
};

const countryISO3 = {
  USA: 'USA',
  UK: 'GBR',
  Germany: 'DEU',
  France: 'FRA',
  Japan: 'JPN',
  China: 'CHN',
  India: 'IND',
  "South Korea": 'KOR',
  Sweden: 'SWE',
  Switzerland: 'CHE',
  Denmark: 'DNK',
  Italy: 'ITA',
  Canada: 'CAN',
  Australia: 'AUS',
  Russia: 'RUS',
  Brazil: 'BRA',
  Mexico: 'MEX',
  Spain: 'ESP',
  Netherlands: 'NLD',
  Singapore: 'SGP',
  UAE: 'ARE',
  "United States of America": 'USA',
  "United Kingdom": 'GBR',
  "Saudi Arabia": 'SAU',
  "South Africa": 'ZAF',
  Turkey: 'TUR',
  Bangladesh: 'BGD',
  // ...add more as needed
};

const categoryHS6 = {
  Electronics: '847130', // Portable computers
  Clothing: '620342', // Men's trousers
  Furniture: '940360', // Wooden furniture
  Automobiles: '870323', // Cars
  'Food & Beverages': '210690', // Food preparations
  Pharmaceuticals: '300490', // Medicines
  Toys: '950300', // Toys, puzzles
  Watches: '910211', // Wrist-watches
  Cosmetics: '330499', // Beauty/makeup
  'Sports Equipment': '950691', // Sports equipment
  Books: '490199', // Printed books
  Jewelry: '711319', // Jewelry
  Footwear: '640399', // Footwear
  'Home Appliances': '850940', // Food grinders/mixers
  // ...add more as needed
};

const allCountries = [
  'USA', 'Germany', 'China', 'India', 'France', 'Brazil', 'UK', 'Japan', 'Australia', 'Canada', 'Italy', 'Netherlands', 'South Korea', 'Switzerland', 'Sweden', 'Russia', 'Mexico', 'Spain', 'Turkey', 'Belgium'
];

const courierNames = [
  'DHL', 'FedEx', 'Aramex', 'UPS', 'Hermes', 'SF Express', 'ZTO', 'YTO', 'Best Express', 'DPD', 'GLS', 'BlueDart', 'Purolator', 'Correios'
];

const disasterAlertData = {
  India: [
    { name: 'Floods and Landslides - India', date: '2024-08-22', status: 'Current' },
    { name: 'Cyclone Remal - Eastern India', date: '2024-07-15', status: 'Current' }
  ],
  Bangladesh: [
    { name: 'Cyclone Remal - Bangladesh', date: '2024-07-15', status: 'Current' },
    { name: 'Monsoon Floods - Bangladesh', date: '2024-08-10', status: 'Current' }
  ],
  Nepal: [
    { name: 'Monsoon Floods - Nepal', date: '2024-08-10', status: 'Current' }
  ],
  Pakistan: [
    { name: 'Floods - Sindh Province', date: '2024-08-05', status: 'Current' }
  ],
  Philippines: [
    { name: 'Typhoon Egay - Philippines', date: '2024-07-28', status: 'Current' }
  ],
  Indonesia: [
    { name: 'Earthquake - Sulawesi', date: '2024-06-18', status: 'Current' }
  ],
  'Myanmar (formerly Burma)': [
    { name: 'Floods - Myanmar', date: '2024-08-12', status: 'Current' }
  ],
  'Sri Lanka': [
    { name: 'Floods - Sri Lanka', date: '2024-08-01', status: 'Current' }
  ],
  Vietnam: [
    { name: 'Typhoon Talim - Vietnam', date: '2024-07-20', status: 'Current' }
  ],
  China: [
    { name: 'Floods - Southern China', date: '2024-07-30', status: 'Current' }
  ],
};

// Ensure every BrandProduct has a cost field
function ensureCost(arr) {
  return arr.map(p => ({ ...p, cost: p.cost !== undefined ? p.cost : 100 }));
}

async function seed() {
  await mongoose.connect('mongodb://localhost:27017/tradewise', { useNewUrlParser: true, useUnifiedTopology: true });
  await Category.deleteMany({});
  await BrandProduct.deleteMany({});
  await Country.deleteMany({});
  await Courier.deleteMany({});
  await CarbonEmission.deleteMany({});
  await Category.insertMany(categories.map(name => ({ name })));
  await BrandProduct.insertMany([
    ...ensureCost(brandProducts),
    ...ensureCost(extraBrandProducts)
  ]);
  await Country.insertMany(
    countryNames.map(name => ({
      name,
      disasterAlerts: disasterAlertData[name] || []
    }))
  );

  // Seed couriers from couriers.json
  const couriersData = JSON.parse(fs.readFileSync(__dirname + '/couriers.json', 'utf-8'));
  await Courier.insertMany(couriersData);

  // Seed carbon emission data
  const carbonEmissions = [
    { courierName: 'DHL', emissionFactor: 0.0008, transportMode: 'air', isGreen: false, description: 'Standard air freight' },
    { courierName: 'FedEx', emissionFactor: 0.0009, transportMode: 'air', isGreen: false, description: 'Standard air freight' },
    { courierName: 'BlueDart', emissionFactor: 0.0006, transportMode: 'mixed', isGreen: false, description: 'Mixed mode transport' },
    { courierName: 'Aramex', emissionFactor: 0.0007, transportMode: 'air', isGreen: false, description: 'Standard air freight' },
    { courierName: 'UPS', emissionFactor: 0.0008, transportMode: 'air', isGreen: false, description: 'Standard air freight' },
    { courierName: 'GreenDHL', emissionFactor: 0.0004, transportMode: 'air', isGreen: true, description: 'Carbon-neutral shipping' },
    { courierName: 'EcoFedEx', emissionFactor: 0.0005, transportMode: 'air', isGreen: true, description: 'Eco-friendly air freight' },
    { courierName: 'SeaFreight', emissionFactor: 0.0002, transportMode: 'sea', isGreen: true, description: 'Ocean freight - lowest carbon footprint' },
    { courierName: 'RailFreight', emissionFactor: 0.0003, transportMode: 'rail', isGreen: true, description: 'Rail transport - sustainable option' },
    { courierName: 'ElectricDelivery', emissionFactor: 0.0001, transportMode: 'electric', isGreen: true, description: 'Electric vehicle delivery - ultra green' }
  ];
  await CarbonEmission.insertMany(carbonEmissions);

  console.log('Database seeded!');
  mongoose.disconnect();
}

seed(); 