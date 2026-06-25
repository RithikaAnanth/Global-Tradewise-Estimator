# TradeWise - Global Retail & Supply Chain Optimizer

TradeWise is an intelligent supply chain optimization web application designed to help businesses and individuals estimate international shipping costs, calculate import duties, assess carbon footprints, and choose green shipping alternatives. 

The application is built with a modern React frontend and a Node.js/Express backend, featuring database-driven calculation models and hands-free voice typing.

---

## 🚀 Key Features

### 1. Import Duty & Courier Estimator
* **Custom Duty Calculation**: Estimate import duties dynamically by specifying the origin, destination, product category, and brand.
* **Courier Service Rates**: Compare different international couriers (DHL, FedEx, BlueDart, Aramex) to find the best shipping options.
* **Smart Search**: Autocomplete inputs for origins, destinations, and products.

### 2. Carbon Footprint Estimator
* **CO₂ Calculations**: Real-time carbon emission calculations based on shipping route distance, shipment weight, and courier transport modes.
* **Emission Level Analysis**: Visually color-coded carbon output classifications (Low, Medium, High).
* **Sustainability Equivalence**: Translates CO₂ numbers into easy-to-understand real-world metrics (e.g., number of trees planted, car miles driven, household electricity saved).

### 3. Green Shipping Alternatives
* **Eco-Friendly Recommendations**: Suggests alternative transport methods such as Sea Freight, Rail Freight, Green DHL, and Electric Delivery.
* **Impact Comparisons**: Allows direct cost-vs-carbon trade-off visualization to encourage green logistics.

### 4. Hands-Free Voice Input (Speech Recognition)
* **Voice-to-Typing**: Seamless voice recognition built into all primary form fields (Origin, Destination, Category, Brand, Product Name, Product Cost).
* **Native Web Speech API**: Leverages browser-native Speech Recognition without requiring external APIs or keys.
* **Fuzzy Parsing**: Automatically matches spoken text to valid dataset values (e.g., matching spoken "electronics" to the exact category "Electronics").
* **Numeric Voice Parser**: Translates spoken currency/numbers (like "fifty dollars" or "two thousand") into numeric form values.

---

## 🛠️ Tech Stack

* **Frontend**: React (v19), Material-UI (MUI v7), React Router, Axios, HTML5 Web Speech API
* **Backend**: Node.js, Express, MongoDB, Mongoose
* **Database**: MongoDB (Local or Atlas)

---

## ⚙️ Getting Started & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v16+ recommended)
* [MongoDB](https://www.mongodb.com/try/download/community) running locally or a MongoDB Atlas URI

### 1. Database Seeding
Populate the database with initial duty rates, courier pricing, and carbon emission factors:
```bash
cd server
npm install
node seed.js
```

### 2. Backend Server Setup
Start the Express API server:
```bash
# From the server/ directory
npm run dev
```
The backend server will run on [http://localhost:5000](http://localhost:5000).

### 3. Frontend Client Setup
Start the React application:
```bash
cd ../client
npm install
npm start
```
The frontend client will run on [http://localhost:3000](http://localhost:3000).

---

## 📁 Project Structure

```text
sparkathon_semicolons-main/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components (e.g., VoiceSearch, CarbonFootprint)
│   │   ├── pages/          # Page components (Home, Result)
│   │   └── App.js          # App entry and router
│   └── package.json
│
├── server/                 # Express backend API
│   ├── models/             # Mongoose database models (Courier, Duty, CarbonEmission)
│   ├── routes/             # Express API endpoints
│   ├── seed.js             # Seed script for the database
│   ├── index.js            # Express server entry point
│   └── package.json
│
└── README.md
```
