import React from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Chip, 
  List, 
  ListItem, 
  ListItemText,
  Button,
  Divider,
  Alert
} from '@mui/material';
import { LocalShipping, DirectionsBoat, Train, ElectricCar, Nature } from '@mui/icons-material';

const CarbonFootprint = ({ carbonData, onSelectGreenAlternative }) => {
  if (!carbonData) return null;

  const getTransportIcon = (mode) => {
    switch (mode) {
      case 'sea': return <DirectionsBoat />;
      case 'rail': return <Train />;
      case 'electric': return <ElectricCar />;
      default: return <LocalShipping />;
    }
  };

  const getEmissionColor = (emissions) => {
    if (emissions < 5) return 'success';
    if (emissions < 10) return 'warning';
    return 'error';
  };

  const getEmissionLevel = (emissions) => {
    if (emissions < 5) return 'Low';
    if (emissions < 10) return 'Medium';
    return 'High';
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Nature color="success" />
        Carbon Footprint Analysis
      </Typography>

      {/* Current Shipment Carbon Impact */}
      <Card sx={{ mb: 2, bgcolor: 'background.paper' }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Current Shipment Impact
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Typography variant="h4" color="primary">
              {carbonData.emissions} kg CO₂
            </Typography>
            <Chip 
              label={getEmissionLevel(carbonData.emissions)}
              color={getEmissionColor(carbonData.emissions)}
              size="small"
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Distance: {carbonData.distance} km | Weight: {carbonData.weight} kg
          </Typography>
        </CardContent>
      </Card>

      {/* Green Alternatives */}
      {carbonData.greenAlternatives && carbonData.greenAlternatives.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Nature color="success" />
              Green Alternatives
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Consider these eco-friendly shipping options to reduce your carbon footprint
            </Alert>
            
            <List>
              {carbonData.greenAlternatives.map((alternative, index) => (
                <div key={alternative.name}>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getTransportIcon(alternative.transportMode || 'land')}
                          <Typography variant="subtitle2">
                            {alternative.name}
                          </Typography>
                          <Chip 
                            label="Green" 
                            color="success" 
                            size="small"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {alternative.description}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                            <Typography variant="body2">
                              Cost: ${alternative.cost}
                            </Typography>
                            <Typography variant="body2">
                              Delivery: {alternative.delivery}
                            </Typography>
                            <Typography variant="body2" color="success.main">
                              CO₂: {(alternative.emissionFactor * carbonData.distance * carbonData.weight).toFixed(2)} kg
                            </Typography>
                          </Box>
                        </Box>
                      }
                    />
                    <Button
                      variant="outlined"
                      color="success"
                      size="small"
                      onClick={() => onSelectGreenAlternative(alternative)}
                    >
                      Select
                    </Button>
                  </ListItem>
                  {index < carbonData.greenAlternatives.length - 1 && <Divider />}
                </div>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* Environmental Impact Comparison */}
      <Card>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Environmental Impact
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Your current shipment will emit {carbonData.emissions} kg of CO₂, equivalent to:
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="body2">
              🌳 {Math.round(carbonData.emissions * 0.5)} tree seedlings grown for 10 years
            </Typography>
            <Typography variant="body2">
              🚗 {Math.round(carbonData.emissions * 0.1)} miles driven by an average car
            </Typography>
            <Typography variant="body2">
              💡 {Math.round(carbonData.emissions * 2)} hours of electricity for a home
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CarbonFootprint; 