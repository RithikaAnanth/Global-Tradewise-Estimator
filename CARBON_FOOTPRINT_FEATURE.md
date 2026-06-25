# Carbon Footprint Feature

## Overview
The TradeWise application now includes a comprehensive carbon emissions estimator that helps users understand the environmental impact of their international shipments and discover greener alternatives.

## Features

### 1. Carbon Emissions Calculation
- **Real-time Calculation**: Automatically calculates CO₂ emissions for each shipment
- **Distance-based**: Uses actual shipping distances between countries
- **Weight-based**: Considers package weight in calculations
- **Courier-specific**: Different emission factors for each courier service

### 2. Green Alternatives
- **Sea Freight**: Lowest carbon footprint (0.0002 kg CO₂/kg/km)
- **Rail Freight**: Sustainable land transport (0.0003 kg CO₂/kg/km)
- **Green DHL**: Carbon-neutral shipping (0.0004 kg CO₂/kg/km)
- **Electric Delivery**: Ultra-green electric vehicles (0.0001 kg CO₂/kg/kg)

### 3. Environmental Impact Visualization
- **Emission Levels**: Color-coded (Low/Medium/High)
- **Comparisons**: Shows equivalent environmental impact
- **Tree Equivalents**: Converts CO₂ to tree seedlings grown for 10 years
- **Car Miles**: Shows equivalent car driving distance
- **Home Electricity**: Shows equivalent home electricity usage

## API Endpoints

### GET /api/carbon/calculate
Calculates carbon emissions for a specific shipment.

**Parameters:**
- `origin`: Origin country
- `dest`: Destination country  
- `courierName`: Selected courier service
- `weight`: Package weight (default: 1kg)

**Response:**
```json
{
  "emissions": 6.4,
  "distance": 8000,
  "weight": 1,
  "courierName": "DHL",
  "greenAlternatives": [...],
  "unit": "kg CO2"
}
```

### GET /api/carbon/alternatives
Returns green shipping alternatives for a route.

**Parameters:**
- `origin`: Origin country
- `dest`: Destination country

**Response:**
```json
{
  "alternatives": [
    {
      "name": "SeaFreight",
      "cost": 800,
      "delivery": "15-20 days",
      "emissionFactor": 0.0002,
      "isGreen": true,
      "description": "Ocean freight - lowest carbon footprint"
    }
  ]
}
```

## Emission Factors

| Transport Mode | Emission Factor (kg CO₂/kg/km) | Description |
|----------------|--------------------------------|-------------|
| Electric Delivery | 0.0001 | Electric vehicles - ultra green |
| Sea Freight | 0.0002 | Ocean freight - lowest carbon |
| Rail Freight | 0.0003 | Rail transport - sustainable |
| Green DHL | 0.0004 | Carbon-neutral shipping |
| Eco FedEx | 0.0005 | Eco-friendly air freight |
| BlueDart | 0.0006 | Mixed mode transport |
| Aramex | 0.0007 | Standard air freight |
| DHL/UPS | 0.0008 | Standard air freight |
| FedEx | 0.0009 | Standard air freight |

## Frontend Integration

The carbon footprint feature is integrated into the Result page with:

1. **Carbon Footprint Component**: Displays current emissions and green alternatives
2. **Interactive Selection**: Users can select green alternatives and see updated estimates
3. **Visual Indicators**: Color-coded emission levels and transport mode icons
4. **Environmental Impact**: Real-world comparisons (trees, car miles, electricity)

## Database Schema

### CarbonEmission Model
```javascript
{
  courierName: String,        // Name of courier service
  emissionFactor: Number,     // kg CO2 per kg per km
  transportMode: String,      // air, sea, land, rail, electric
  isGreen: Boolean,          // Indicates green option
  description: String         // Description of green initiatives
}
```

## Future Enhancements

1. **Real Distance APIs**: Integrate with Google Maps or similar for accurate distances
2. **Dynamic Emission Factors**: Real-time emission data from courier APIs
3. **Carbon Offsetting**: Integration with carbon offset providers
4. **Sustainability Scoring**: Overall sustainability score for shipments
5. **Historical Tracking**: Track carbon footprint over time

## Setup Instructions

1. **Database**: Run the seed script to populate carbon emission data
   ```bash
   cd server
   node seed.js
   ```

2. **Backend**: The carbon routes are automatically included in the main server

3. **Frontend**: The CarbonFootprint component is imported and used in Result.js

## No External APIs Required

The current implementation uses:
- **Static distance data**: Pre-defined distances between major countries
- **Rule-based emission factors**: Industry-standard emission factors
- **Local calculations**: All calculations performed server-side

This makes the feature completely self-contained and doesn't require any external API keys or services. 