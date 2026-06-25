import React, { useEffect, useState, useContext, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Button, Typography, MenuItem, TextField, CircularProgress, Alert, Grid, Card, CardContent, Paper, Divider, IconButton, useTheme, AppBar, Toolbar, Link as MuiLink, useScrollTrigger, Slide } from '@mui/material';
import axios from 'axios';
import { fallbackDuties, globalDefaultDuty } from '../fallbackDuties';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PublicIcon from '@mui/icons-material/Public';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { ColorModeContext } from '../App';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import CarbonFootprint from '../components/CarbonFootprint';
import { Nature } from '@mui/icons-material';
import AddIcon from '@mui/icons-material/Add';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import EventIcon from '@mui/icons-material/Event';
import VoiceSearch from '../components/VoiceSearch';

// Simple ISO3 mapping for demo (expand as needed)
const countryToISO3 = {
  Australia: 'AUS',
  Bangladesh: 'BGD',
  USA: 'USA',
  India: 'IND',
  China: 'CHN',
  Germany: 'DEU',
  France: 'FRA',
  Japan: 'JPN',
  // ...add more as needed
};
// Simple HS6 mapping for demo (expand as needed)
const productToHS6 = {
  'Hasbro Puzzle': '950300', // Toys, puzzles
  // Add more mappings for your products
};

// Add a mapping for country to currency code
const countryToCurrency = {
  'United States of America': 'USD',
  'USA': 'USD',
  'United Kingdom': 'GBP',
  'UK': 'GBP',
  'Germany': 'EUR',
  'France': 'EUR',
  'Japan': 'JPY',
  'China': 'CNY',
  'India': 'INR',
  'South Korea': 'KRW',
  'Sweden': 'SEK',
  'Switzerland': 'CHF',
  'Denmark': 'DKK',
  'Italy': 'EUR',
  'Canada': 'CAD',
  'Australia': 'AUD',
  'Russia': 'RUB',
  'Brazil': 'BRL',
  'Mexico': 'MXN',
  'Spain': 'EUR',
  'Netherlands': 'EUR',
  'Singapore': 'SGD',
  'UAE': 'AED',
  'Saudi Arabia': 'SAR',
  'South Africa': 'ZAR',
  'Turkey': 'TRY',
  'Belgium': 'EUR',
  // ...add more as needed
};

export default function Result() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [duty, setDuty] = useState(null);
  const [dutyAmount, setDutyAmount] = useState(null);
  const [dutyLoading, setDutyLoading] = useState(false);
  const [dutyError, setDutyError] = useState('');
  const [couriers, setCouriers] = useState([]);
  const [selectedCourier, setSelectedCourier] = useState('');
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const colorMode = useContext(ColorModeContext);
  const theme = useTheme();
  const [geoRiskAlerts, setGeoRiskAlerts] = useState([]); // [{country, alerts: [{name, date, status}]}]
  const [multiLegs, setMultiLegs] = useState([]); // User-added stops
  const [routeOptResult, setRouteOptResult] = useState(null);
  const [routeOptLoading, setRouteOptLoading] = useState(false);
  const [routeOptError, setRouteOptError] = useState('');
  const [topRoutes, setTopRoutes] = useState([]);
  const [topRoutesLoading, setTopRoutesLoading] = useState(false);
  const [topRoutesError, setTopRoutesError] = useState('');
  const [selectedTopRouteIdx, setSelectedTopRouteIdx] = useState(null);
  const [showTimeline, setShowTimeline] = useState(false);
  const [timelineData, setTimelineData] = useState(null);
  const [returnEstimate, setReturnEstimate] = useState(null);
  const [returnLoading, setReturnLoading] = useState(false);
  const [returnError, setReturnError] = useState('');

  // Add voice search states
  const [listeningCourier, setListeningCourier] = useState(false);
  const [listeningStop, setListeningStop] = useState({});
  const [listeningAction, setListeningAction] = useState(false);

  // Section refs for navigation
  const refOrder = useRef(null);
  const refEstimate = useRef(null);
  const refCarbon = useRef(null);
  const refTopRoutes = useRef(null);
  const refSimulator = useRef(null);
  const refTimeline = useRef(null);
  const refSuggestions = useRef(null);

  // Smooth scroll handler
  const scrollToRef = (ref) => {
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Hide nav on scroll down (optional, for modern feel)
  function HideOnScroll(props) {
    const { children } = props;
    const trigger = useScrollTrigger();
    return (
      <Slide appear={false} direction="down" in={!trigger}>
        {children}
      </Slide>
    );
  }

  // Fetch real import duty from backend
  useEffect(() => {
    if (!state) return;
    setDutyLoading(true);
    setDutyError('');
    const originISO3 = countryToISO3[state.origin] || state.origin;
    const destISO3 = countryToISO3[state.dest] || state.dest;
    const hs6 = productToHS6[state.product] || '950300'; // fallback to toys
    const year = new Date().getFullYear();
    axios.get('/api/tariff', {
      params: {
        reporter: originISO3,
        partner: destISO3,
        hs6,
        year,
        cif: state.productCost
      }
    })
      .then(res => {
        let rate = res.data.rate;
        if (!rate || rate === 0) {
          rate = fallbackDuties?.[state.dest]?.[state.origin]?.[hs6] ?? globalDefaultDuty;
          setDutyError('No real import duty found for this product/country. Fallback used.');
        }
        setDuty(rate);
        setDutyAmount((rate * state.productCost) / 100);
      })
      .catch(err => {
        const rate = fallbackDuties?.[state.dest]?.[state.origin]?.[hs6] ?? globalDefaultDuty;
        setDuty(rate);
        setDutyAmount((rate * state.productCost) / 100);
        setDutyError('No real import duty found for this product/country. Fallback used.');
      })
      .finally(() => setDutyLoading(false));
  }, [state]);

  useEffect(() => {
    if (!state) return;
    const fetchData = async () => {
      const couriersRes = await axios.get('/api/couriers', {
        params: {
          origin: state.origin,
          dest: state.dest,
          product: state.product
        }
      });
      setCouriers(couriersRes.data.couriers);
      if (couriersRes.data.couriers.length > 0) {
        setSelectedCourier(couriersRes.data.couriers[0].name);
      }
    };
    fetchData();
  }, [state]);

  // Fetch suggestions for alternative origins
  useEffect(() => {
    if (!state) return;
    axios.get('/api/estimate/suggestions', {
      params: {
        product: state.product,
        dest: state.dest,
        productCost: state.productCost,
        origin: state.origin
      }
    }).then(res => {
      setSuggestions(res.data.suggestions || []);
    });
  }, [state]);

  // Fetch geo-risk alerts for origin and destination
  useEffect(() => {
    if (!state) return;
    const fetchAlerts = async () => {
      const countries = [state.origin, state.dest];
      const results = await Promise.all(
        countries.map(async (country) => {
          try {
            const res = await axios.get('/api/geo-risk-alert', { params: { country } });
            return { country, alerts: res.data.alerts || [] };
          } catch (e) {
            return { country, alerts: [] };
          }
        })
      );
      setGeoRiskAlerts(results.filter(r => r.alerts.length > 0));
    };
    fetchAlerts();
  }, [state]);

  const handleEstimate = async () => {
    setLoading(true);
    const res = await axios.post('/api/estimate', {
      origin: state.origin,
      dest: state.dest,
      product: state.product,
      productCost: Number(state.productCost),
      weight: '1kg',
      courierName: selectedCourier
    });
    setEstimate(res.data);
    setLoading(false);
  };

  // Handler for adding a stop
  const handleAddStop = () => setMultiLegs([...multiLegs, '']);
  // Handler for changing a stop
  const handleChangeStop = (idx, value) => {
    const newLegs = [...multiLegs];
    newLegs[idx] = value;
    setMultiLegs(newLegs);
  };
  // Handler for removing a stop
  const handleRemoveStop = idx => {
    const newLegs = [...multiLegs];
    newLegs.splice(idx, 1);
    setMultiLegs(newLegs);
  };
  // Handler for submitting route optimization
  const handleRouteOptimize = async () => {
    setRouteOptLoading(true);
    setRouteOptError('');
    setRouteOptResult(null);
    try {
      const legs = [state.origin, ...multiLegs.filter(Boolean), state.dest];
      const res = await axios.post('/api/route-optimize', {
        legs,
        product: state.product,
        productCost: state.productCost,
        weight: '1kg'
      });
      setRouteOptResult(res.data);
    } catch (e) {
      setRouteOptError('Could not optimize route.');
    } finally {
      setRouteOptLoading(false);
    }
  };

  // Handler for fetching top route options
  const handleFetchTopRoutes = async () => {
    setTopRoutesLoading(true);
    setTopRoutesError('');
    setTopRoutes([]);
    setSelectedTopRouteIdx(null);
    try {
      const res = await axios.post('/api/route-optimize/top', {
        origin: state.origin,
        destination: state.dest,
        product: state.product,
        productCost: state.productCost
      });
      setTopRoutes(res.data.routes || []);
    } catch (e) {
      setTopRoutesError('Could not fetch top route options.');
    } finally {
      setTopRoutesLoading(false);
    }
  };

  // Handler for estimating return cost
  const handleReturnEstimate = async () => {
    setReturnLoading(true);
    setReturnError('');
    setReturnEstimate(null);
    try {
      const res = await axios.post('/api/estimate', {
        origin: state.dest,
        dest: state.origin,
        product: state.product,
        productCost: Number(state.productCost),
        weight: '1kg',
        courierName: '' // Let backend pick best/cheapest
      });
      setReturnEstimate(res.data);
    } catch (e) {
      setReturnError('Could not estimate return cost.');
    } finally {
      setReturnLoading(false);
    }
  };

  // Handler to build timeline data from a selected route
  const buildTimeline = (route) => {
    if (!route || !route.breakdown) return null;
    const today = new Date();
    let dayCounter = 1;
    let events = [];
    for (let i = 0; i < route.breakdown.length; i++) {
      const leg = route.breakdown[i];
      const departDay = new Date(today);
      departDay.setDate(today.getDate() + dayCounter - 1);
      events.push({
        label: `Day ${dayCounter}: Export from ${leg.from}`,
        date: departDay.toLocaleDateString(),
        desc: `Shipment leaves ${leg.from} for ${leg.to}`
      });
      if (leg.timeDays > 1) {
        events.push({
          label: `Day ${dayCounter + 1}–${dayCounter + leg.timeDays - 1}: In transit (${leg.from} → ${leg.to})`,
          date: '',
          desc: `Shipment is in transit from ${leg.from} to ${leg.to}`
        });
      }
      dayCounter += leg.timeDays;
      const arriveDay = new Date(today);
      arriveDay.setDate(today.getDate() + dayCounter - 1);
      events.push({
        label: `Day ${dayCounter}: Arrives at ${leg.to}`,
        date: arriveDay.toLocaleDateString(),
        desc: `Shipment arrives at ${leg.to}`
      });
    }
    return {
      totalDays: dayCounter - 1,
      arrivalDate: (() => { const d = new Date(today); d.setDate(today.getDate() + dayCounter - 1); return d.toLocaleDateString(); })(),
      events
    };
  };

  // Voice input handlers
  const handleVoiceCourier = (val) => {
    const input = val.toLowerCase().trim();
    const matchedCourier = couriers.find(c => 
      c.name.toLowerCase().includes(input) || 
      input.includes(c.name.toLowerCase())
    );
    if (matchedCourier) {
      setSelectedCourier(matchedCourier.name);
    }
  };

  const handleVoiceStop = (val, idx) => {
    setMultiLegs(prev => {
      const newLegs = [...prev];
      newLegs[idx] = val;
      return newLegs;
    });
  };

  const handleVoiceAction = (val) => {
    const input = val.toLowerCase().trim();
    
    if (input.includes('estimate') || input.includes('final')) {
      handleEstimate();
    } else if (input.includes('route') || input.includes('simulate')) {
      handleRouteOptimize();
    } else if (input.includes('top routes') || input.includes('fetch routes')) {
      handleFetchTopRoutes();
    } else if (input.includes('return') || input.includes('reverse')) {
      handleReturnEstimate();
    } else if (input.includes('add stop') || input.includes('add leg')) {
      handleAddStop();
    }
  };

  if (!state) return <Typography>Invalid access. Go back to Home.</Typography>;

  // Helper for alternating backgrounds
  const frameBg = [
    'linear-gradient(135deg, #e3f2fd 60%, #fffde7 100%)',
    'linear-gradient(135deg, #f5f7fa 60%, #e3f2fd 100%)',
    'linear-gradient(135deg, #fffde7 60%, #f5f7fa 100%)',
    'linear-gradient(135deg, #f4f6fb 60%, #e3f2fd 100%)',
    'linear-gradient(135deg, #e3f2fd 60%, #f4f6fb 100%)',
    'linear-gradient(135deg, #f5f7fa 60%, #fffde7 100%)',
    'linear-gradient(135deg, #fffde7 60%, #e3f2fd 100%)',
    'linear-gradient(135deg, #e3f2fd 60%, #f5f7fa 100%)',
  ];

  return (
    <Box sx={{ width: '100%', bgcolor: '#f4f6fb' }}>
      {/* Sticky Navigation Bar */}
      <HideOnScroll>
        <AppBar position="sticky" color="default" elevation={4} sx={{ zIndex: 1201, boxShadow: '0 2px 12px 0 #1976d233' }}>
          <Toolbar sx={{ justifyContent: 'center', gap: 3 }}>
            {[{label:'Order',ref:refOrder},{label:'Estimate',ref:refEstimate},{label:'Carbon',ref:refCarbon},{label:'Top Routes',ref:refTopRoutes},{label:'Simulator',ref:refSimulator},{label:'Timeline',ref:refTimeline},{label:'Suggestions',ref:refSuggestions},{label:'Return',ref:null}].map((item, idx) => (
              <MuiLink
                key={item.label}
                component="button"
                underline="none"
                color="primary"
                fontWeight={700}
                sx={{
                  fontSize: 17,
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  transition: 'background 0.2s',
                  '&:hover': { background: '#e3f2fd', color: 'primary.main' },
                  boxShadow: idx === 0 ? '0 2px 8px 0 #1976d222' : undefined
                }}
                onClick={() => item.ref && scrollToRef(item.ref)}
              >
                {item.label}
              </MuiLink>
            ))}
          </Toolbar>
        </AppBar>
      </HideOnScroll>
      {/* Frame 1: Order Details & Disaster Alert */}
      <Box ref={refOrder} id="order" sx={{ maxWidth: 900, mx: 'auto', mt: 6, mb: 6, px: 2, background: frameBg[0], borderRadius: 5, boxShadow: 6, py: 4 }}>
      <Box sx={{ position: 'absolute', top: 24, right: 32, zIndex: 10 }}>
        <IconButton onClick={colorMode.toggleColorMode} color="inherit">
          {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>
      </Box>
        {/* Geo-Risk Alerts */}
        {geoRiskAlerts.map(({ country, alerts }) => (
          alerts.map((alert, idx) => (
            <Alert severity="warning" sx={{ mb: 2 }} key={country + idx}>
              <b>{country}:</b> <br />
              <span role="img" aria-label="warning">⚠️</span> Disaster Alert: {alert.name} <br />
              <small>Status: {alert.status} | Date: {new Date(alert.date).toLocaleDateString()}</small><br />
              <b>Expect potential customs delays.</b>
            </Alert>
          ))
        ))}
      <Paper elevation={4} sx={{ p: 4, borderRadius: 4, mb: 4, background: theme.palette.background.paper, color: theme.palette.text.primary }}>
        <Typography variant="h4" fontWeight={700} color="primary" gutterBottom align="center">
          <PublicIcon sx={{ fontSize: 40, mr: 1, verticalAlign: 'middle' }} />
          TradeWise Estimation Result
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Grid container spacing={3}>
            {/* Left Side - Final Estimate */}
            <Grid item xs={6} md={6}>
            <Card elevation={2} sx={{ borderRadius: 3, mb: 2, background: theme.palette.background.paper, color: theme.palette.text.primary }}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>Order Details</Typography>
                <Typography><b>Origin:</b> {state.origin}</Typography>
                <Typography><b>Destination:</b> {state.dest}</Typography>
                <Typography><b>Product:</b> {state.product}</Typography>
                <Typography><b>Product Cost:</b> {countryToCurrency[state.dest] || '$'} {state.productCost}</Typography>
                <Typography sx={{ mt: 2 }}>
                  <b>Estimated Import Duty:</b> {dutyLoading ? <CircularProgress size={16} /> : `${duty ?? '-'}%`}
                  {dutyAmount !== null && !dutyLoading && (
                    <> (Duty Amount: {countryToCurrency[state.dest] || '$'} {dutyAmount.toFixed(2)})</>
                  )}
                </Typography>
                <TextField
                  select
                  label={<><LocalShippingIcon sx={{ fontSize: 20, mr: 1, verticalAlign: 'middle', color: 'primary.main' }} />Select Courier</>}
                  value={selectedCourier}
                  onChange={e => setSelectedCourier(e.target.value)}
                  fullWidth
                  margin="normal"
                  variant="filled"
                  sx={{
                    mt: 2,
                    borderRadius: 2,
                    background: theme.palette.mode === 'light' ? '#f5f7fa' : '#23272b',
                    boxShadow: theme.shadows[1],
                    '& .MuiFilledInput-root': {
                      borderRadius: 2,
                      background: 'transparent',
                      color: theme.palette.text.primary,
                    },
                    '& .MuiInputLabel-root': {
                      color: theme.palette.text.secondary,
                    },
                    '& .MuiSelect-icon': {
                      color: theme.palette.text.secondary,
                    },
                  }}
                >
                  {couriers.map(c => (
                    <MenuItem key={c.name} value={c.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, color: theme.palette.text.primary }}>
                      <LocalShippingIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                      <span style={{ fontWeight: 500 }}>{c.name}</span>
                      <span style={{ color: theme.palette.text.secondary, fontSize: 13 }}>({c.delivery}, {countryToCurrency[state.dest] || '$'} {c.cost})</span>
                    </MenuItem>
                  ))}
                </TextField>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button variant="contained" color="primary" fullWidth sx={{ mt: 2, py: 1.5, fontWeight: 600, fontSize: 18, borderRadius: 2 }} onClick={handleEstimate} disabled={loading || !selectedCourier}>
                    {loading ? <CircularProgress size={24} /> : 'Get Final Estimate'}
                  </Button>
                  <VoiceSearch
                    onVoiceInput={handleVoiceAction}
                    isListening={listeningAction}
                    setIsListening={setListeningAction}
                    fieldName="action"
                    disabled={false}
                  />
                </Box>
              </CardContent>
            </Card>
              
              {/* Final Estimate Results */}
            <Card elevation={2} sx={{ borderRadius: 3, mb: 2, background: theme.palette.mode === 'light' ? '#f9fbe7' : '#23272b', color: theme.palette.text.primary }}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>Final Estimate</Typography>
                {estimate && (
                  <>
                    <Typography sx={{ mb: 1 }}><MonetizationOnIcon sx={{ fontSize: 18, mr: 1, color: 'success.main' }} />
                      <b>Import Duty:</b> {countryToCurrency[state.dest] || '$'} {estimate.dutyCost?.toFixed(2) ?? '0.00'} ({estimate.dutyPercent ?? 0}%)
                    </Typography>
                    <Typography sx={{ mb: 1 }}><LocalShippingIcon sx={{ fontSize: 18, mr: 1, color: 'primary.main' }} />
                      <b>Shipping:</b> {countryToCurrency[state.dest] || '$'} {estimate.shipping?.cost ?? 0} ({estimate.shipping?.name}, {estimate.shipping?.delivery})
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="h5" fontWeight={700} color="primary">
                      Total Cost: {countryToCurrency[state.dest] || '$'} {estimate.total?.toFixed(2) ?? '0.00'}
                    </Typography>
                  </>
                )}
                {!estimate && (
                  <Typography color="text.secondary" sx={{ mt: 2 }}>
                    Please select a courier and click "Get Final Estimate" to see the total cost.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
            
            {/* Right Side - Carbon Footprint Analysis */}
            <Grid item xs={6} md={6}>
              {estimate && estimate.carbonEmissions ? (
                <CarbonFootprint 
                  carbonData={estimate.carbonEmissions}
                  onSelectGreenAlternative={(alternative) => {
                    // Update the estimate with the green alternative
                    setEstimate({
                      ...estimate,
                      shipping: {
                        name: alternative.name,
                        cost: alternative.cost,
                        delivery: alternative.delivery
                      },
                      total: estimate.dutyCost + alternative.cost + Number(state.productCost),
                      carbonEmissions: {
                        ...estimate.carbonEmissions,
                        emissions: (alternative.emissionFactor * estimate.carbonEmissions.distance * estimate.carbonEmissions.weight).toFixed(2),
                        courierName: alternative.name
                      }
                    });
                    setSelectedCourier(alternative.name);
                  }}
                />
              ) : (
                <Card elevation={2} sx={{ borderRadius: 3, mb: 2, background: theme.palette.background.paper, color: theme.palette.text.primary }}>
                  <CardContent>
                    <Typography variant="h6" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Nature color="success" />
                      Carbon Footprint Analysis
                    </Typography>
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                      Carbon footprint data will appear here after you get the final estimate.
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </Grid>
        </Grid>
      </Paper>
      </Box>
      {/* Frame 2: Top Route Options */}
      <Box ref={refTopRoutes} id="toproutes" sx={{ maxWidth: 900, mx: 'auto', mb: 6, px: 2, background: frameBg[3], borderRadius: 5, boxShadow: 6, py: 4 }}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mt: 4, mb: 4 }}>
          <Typography variant="h6" color="primary" fontWeight={700} gutterBottom>
            🚚 Top Route Options
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            See the fastest, cheapest, and greenest shipping routes (auto-generated).
          </Typography>
          <Button variant="contained" color="primary" onClick={handleFetchTopRoutes} disabled={topRoutesLoading} sx={{ mb: 2 }}>
            {topRoutesLoading ? <CircularProgress size={20} /> : 'Show Top Route Options'}
          </Button>
          {topRoutesError && <Alert severity="error" sx={{ mt: 2 }}>{topRoutesError}</Alert>}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {topRoutes.map((route, idx) => (
              <Grid item xs={12} md={4} key={idx}>
                <Card elevation={selectedTopRouteIdx === idx ? 6 : 2} sx={{ borderRadius: 2, border: selectedTopRouteIdx === idx ? '2px solid #1976d2' : undefined }}>
                  <CardContent>
                    <Typography variant="subtitle2" color="primary" fontWeight={600}>
                      {idx === 0 ? 'Fastest' : idx === 1 ? 'Cheapest' : 'Greenest'} Route
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {route.legs.join(' → ')}
                    </Typography>
                    <Typography variant="body2"><b>Cost:</b> ${route.totalCost.toFixed(2)}</Typography>
                    <Typography variant="body2"><b>Time:</b> {route.totalTime} days</Typography>
                    <Typography variant="body2"><b>CO₂:</b> {route.totalCarbon.toFixed(2)} kg</Typography>
                    <Button
                      variant={selectedTopRouteIdx === idx ? 'contained' : 'outlined'}
                      color="primary"
                      size="small"
                      sx={{ mt: 1 }}
                      onClick={() => setSelectedTopRouteIdx(idx)}
                    >
                      {selectedTopRouteIdx === idx ? 'Selected' : 'Select this route'}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          {selectedTopRouteIdx !== null && topRoutes[selectedTopRouteIdx] && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Leg Breakdown</Typography>
              <Grid container spacing={2}>
                {topRoutes[selectedTopRouteIdx].breakdown.map((leg, idx) => (
                  <Grid item xs={12} md={6} key={idx}>
                    <Card elevation={2} sx={{ borderRadius: 2 }}>
                      <CardContent>
                        <Typography variant="body2"><b>{leg.from} → {leg.to}</b></Typography>
                        <Typography variant="body2">Duty: {leg.dutyPercent}% (${leg.dutyCost.toFixed(2)})</Typography>
                        <Typography variant="body2">Shipping: ${leg.shippingCost} ({leg.shipping.name}, {leg.shipping.delivery})</Typography>
                        <Typography variant="body2">Time: {leg.timeDays} days</Typography>
                        <Typography variant="body2">Leg Total: ${leg.legTotal.toFixed(2)}</Typography>
                        {leg.carbonEmissions && (
                          <Typography variant="body2" color="success.main">CO₂: {leg.carbonEmissions.emissions} kg</Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
              {/* Show Timeline Button */}
              <Button
                variant="outlined"
                color="secondary"
                sx={{ mt: 3 }}
                onClick={() => {
                  setTimelineData(buildTimeline(topRoutes[selectedTopRouteIdx]));
                  setShowTimeline(true);
                }}
              >
                Show Timeline
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
      {/* Frame 3: Import Timeline Simulator (conditionally rendered) */}
      {showTimeline && timelineData && (
        <Box ref={refTimeline} id="timeline" sx={{ maxWidth: 900, mx: 'auto', mb: 6, px: 2, background: frameBg[5], borderRadius: 5, boxShadow: 6, py: 4 }}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mt: 2, mb: 4, background: '#f5f7fa' }}>
            <Typography variant="h6" color="primary" fontWeight={700} gutterBottom>
              ⏳ Import Timeline Simulator
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              You place the order today → It reaches you in {timelineData.totalDays} days ({timelineData.arrivalDate})
            </Typography>
            <Timeline position="right">
              {timelineData.events.map((event, idx) => (
                <TimelineItem key={idx}>
                  <TimelineSeparator>
                    <TimelineDot color="primary"><EventIcon /></TimelineDot>
                    {idx < timelineData.events.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="body2" fontWeight={600}>{event.label}</Typography>
                    {event.date && <Typography variant="caption" color="text.secondary">{event.date}</Typography>}
                    <Typography variant="caption" color="text.secondary">{event.desc}</Typography>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
            <Button variant="outlined" color="primary" sx={{ mt: 2 }} onClick={() => setShowTimeline(false)}>
              Hide Timeline
            </Button>
          </Paper>
        </Box>
      )}
      {/* Frame 4: Multi-leg Route Simulator */}
      <Box ref={refSimulator} id="simulator" sx={{ maxWidth: 900, mx: 'auto', mb: 6, px: 2, background: frameBg[4], borderRadius: 5, boxShadow: 6, py: 4 }}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mt: 4, mb: 4 }}>
          <Typography variant="h6" color="primary" fontWeight={700} gutterBottom>
            🛤 Route Optimization (Multi-leg Shipping)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Simulate multi-hop shipping routes (e.g., China → Dubai → India) and compare with direct shipment.
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 2 }}>
            <TextField value={state.origin} label="Origin" size="small" disabled sx={{ width: 140 }} />
            {multiLegs.map((stop, idx) => (
              <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  value={stop}
                  label={`Stop ${idx + 1}`}
                  size="small"
                  onChange={e => handleChangeStop(idx, e.target.value)}
                  sx={{ width: 140 }}
                />
                <VoiceSearch
                  onVoiceInput={(val) => handleVoiceStop(val, idx)}
                  isListening={listeningStop[idx] || false}
                  setIsListening={(listening) => setListeningStop(prev => ({ ...prev, [idx]: listening }))}
                  fieldName={`stop-${idx}`}
                  disabled={false}
                />
                <Button color="error" size="small" onClick={() => handleRemoveStop(idx)}>-</Button>
              </Box>
            ))}
            <Button startIcon={<AddIcon />} onClick={handleAddStop} size="small" variant="outlined">Add Stop</Button>
            <TextField value={state.dest} label="Destination" size="small" disabled sx={{ width: 140 }} />
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button variant="contained" color="primary" onClick={handleRouteOptimize} disabled={routeOptLoading || !state.origin || !state.dest} sx={{ mb: 2 }}>
              {routeOptLoading ? <CircularProgress size={20} /> : 'Simulate Route'}
            </Button>
            <VoiceSearch
              onVoiceInput={handleVoiceAction}
              isListening={listeningAction}
              setIsListening={setListeningAction}
              fieldName="action"
              disabled={false}
            />
          </Box>
          
          {routeOptResult && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" fontWeight={600} color="primary">Comparison</Typography>
              <Paper elevation={1} sx={{ p: 2, borderRadius: 2, mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Route: {routeOptResult.breakdown.map(l => l.from).join(' → ')} → {routeOptResult.breakdown[routeOptResult.breakdown.length-1].to}</Typography>
                <Typography variant="body1" sx={{ mt: 1 }}><b>Total Cost:</b> ${routeOptResult.totalCost.toFixed(2)} | <b>Total Time:</b> {routeOptResult.totalTime} days</Typography>
              </Paper>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 2 }}>Leg Breakdown</Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {routeOptResult.breakdown.map((leg, idx) => (
                  <Grid item xs={12} md={6} key={idx}>
                    <Card elevation={2} sx={{ borderRadius: 2 }}>
                      <CardContent>
                        <Typography variant="body2"><b>{leg.from} → {leg.to}</b></Typography>
                        <Typography variant="body2">Duty: {leg.dutyPercent}% (${leg.dutyCost.toFixed(2)})</Typography>
                        <Typography variant="body2">Shipping: ${leg.shippingCost} ({leg.shipping.name}, {leg.shipping.delivery})</Typography>
                        <Typography variant="body2">Time: {leg.timeDays} days</Typography>
                        <Typography variant="body2">Leg Total: ${leg.legTotal.toFixed(2)}</Typography>
                        {leg.carbonEmissions && (
                          <Typography variant="body2" color="success.main">CO₂: {leg.carbonEmissions.emissions} kg</Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
              <Button
                variant="outlined"
                color="secondary"
                sx={{ mt: 3 }}
                onClick={() => {
                  setTimelineData(buildTimeline(routeOptResult));
                  setShowTimeline(true);
                }}
              >
                Show Timeline
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
      {/* Frame 6: Suggestions */}
      <Box ref={refSuggestions} id="suggestions" sx={{ maxWidth: 900, mx: 'auto', mb: 6, px: 2, background: frameBg[6], borderRadius: 5, boxShadow: 6, py: 4 }}>
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" color="primary" sx={{ mb: 2 }}>Other option available for importing:</Typography>
          <Grid container spacing={2}>
            {suggestions.slice(0, 3).map((s, idx) => (
              <Grid item xs={12} md={4} key={s.origin}>
                <Card elevation={3} sx={{ borderRadius: 3, transition: '0.2s', background: theme.palette.background.paper, color: theme.palette.text.primary, '&:hover': { boxShadow: 8, background: theme.palette.mode === 'light' ? '#e3f2fd' : '#23272b' } }}>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={600} color="secondary" gutterBottom>
                      <PublicIcon sx={{ fontSize: 18, mr: 1, color: 'secondary.main' }} />Origin: {s.origin}
                    </Typography>
                    <Typography><b>Product Cost:</b> {countryToCurrency[s.origin] || '$'} {s.productCost?.toFixed(2)}</Typography>
                    {s.shipping && (
                      <Typography><b>Best Courier:</b> {s.shipping.name} ({s.shipping.delivery}, {countryToCurrency[state.dest] || '$'} {s.shipping.cost})</Typography>
                    )}
                    <Typography><b>Import Duty:</b> {countryToCurrency[state.dest] || '$'} {s.dutyCost.toFixed(2)} ({s.dutyPercent}%)</Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography fontWeight={700} color="primary"><b>Total Cost:</b> {countryToCurrency[state.dest] || '$'} {s.total.toFixed(2)}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>
      {/* Frame 7: Return Cost Estimator */}
      <Box id="returncost" sx={{ maxWidth: 900, mx: 'auto', mb: 6, px: 2, background: frameBg[7], borderRadius: 5, boxShadow: 6, py: 4 }}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, background: 'transparent' }}>
          <Typography variant="h5" color="secondary" fontWeight={800} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            🔄 Return Cost Estimator
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2, fontSize: 17 }}>
            What if you have to send this back? Estimate the cost of returning your shipment to the origin country. Useful for fragile, expensive, or high-duty items.
          </Typography>
          <Button variant="contained" color="secondary" onClick={handleReturnEstimate} disabled={returnLoading} sx={{ mb: 2, fontWeight: 700, borderRadius: 2, fontSize: 16, boxShadow: 2 }}>
            {returnLoading ? <CircularProgress size={20} /> : 'Estimate Return Cost'}
          </Button>
          {returnError && <Alert severity="error" sx={{ mt: 2 }}>{returnError}</Alert>}
          {returnEstimate && (
            <Box sx={{ mt: 2, p: 2, borderRadius: 2, background: '#fff', boxShadow: 2 }}>
              <Typography variant="subtitle1" fontWeight={700} color="secondary">Reverse Shipment</Typography>
              <Typography variant="body2">From: {state.dest} → To: {state.origin}</Typography>
              <Typography variant="body2">Shipping: ${returnEstimate.shipping?.cost ?? 0} ({returnEstimate.shipping?.name}, {returnEstimate.shipping?.delivery})</Typography>
              <Typography variant="body2">Estimated Time: {returnEstimate.shipping?.delivery}</Typography>
              <Typography variant="body2">Duty: {returnEstimate.dutyPercent ?? 0}% (if applicable)</Typography>
              <Typography variant="caption" color="text.secondary">Consider return cost before ordering fragile or high-value items.</Typography>
            </Box>
          )}
        </Paper>
      </Box>
      {/* Back to Home Button */}
      <Box sx={{ maxWidth: 900, mx: 'auto', mb: 6, px: 2, textAlign: 'center' }}>
        <Button variant="outlined" sx={{ mt: 4, mb: 2, borderRadius: 2, fontWeight: 700, fontSize: 18, px: 4, py: 1.5, boxShadow: 2 }} onClick={() => navigate('/')}>BACK TO HOME</Button>
      </Box>
    </Box>
  );
} 