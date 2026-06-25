import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, MenuItem, TextField, Typography, Autocomplete, Paper, Card, CardContent, Grid, Divider, IconButton, useTheme } from '@mui/material';
import PublicIcon from '@mui/icons-material/Public';
import CategoryIcon from '@mui/icons-material/Category';
import StoreIcon from '@mui/icons-material/Store';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import FlightLandIcon from '@mui/icons-material/FlightLand';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import axios from 'axios';
import { ColorModeContext } from '../App';
import VoiceSearch from '../components/VoiceSearch';

const countries = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia (Czech Republic)", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini (fmr. 'Swaziland')", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Holy See", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar (formerly Burma)", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine State", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States of America", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

export default function Home() {
  const [form, setForm] = useState({
    origin: '',
    dest: '',
    category: '',
    brand: '',
    product: '',
    productCost: ''
  });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [currency, setCurrency] = useState('');
  const navigate = useNavigate();
  const colorMode = useContext(ColorModeContext);
  const theme = useTheme();

  // Add listening states for each field
  const [listeningOrigin, setListeningOrigin] = useState(false);
  const [listeningDest, setListeningDest] = useState(false);
  const [listeningCategory, setListeningCategory] = useState(false);
  const [listeningBrand, setListeningBrand] = useState(false);
  const [listeningProduct, setListeningProduct] = useState(false);
  const [listeningProductCost, setListeningProductCost] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    axios.get('/api/categories')
      .then(res => {
        // Filter out any undefined or null values and ensure we have valid category names
        const validCategories = (res.data.categories || [])
          .filter(c => c && c.name && typeof c.name === 'string')
          .map(c => c.name);
        setCategories(validCategories);
      })
      .catch(err => {
        console.error('Error fetching categories:', err);
        setCategories([]);
      });
  }, []);

  // Fetch brands for selected category
  useEffect(() => {
    if (!form.category) {
      setBrands([]);
      setForm(f => ({ ...f, brand: '', product: '' }));
      return;
    }
    // Fetch all products for the selected category to extract unique brands
    axios.get('/api/brand-products', { params: { category: form.category } })
      .then(res => {
        // Filter out any undefined or null values and ensure we have valid brand names
        const validBrands = (res.data.products || [])
          .filter(p => p && p.brand && typeof p.brand === 'string')
          .map(p => p.brand);
        const uniqueBrands = [...new Set(validBrands)];
        setBrands(uniqueBrands);
        setForm(f => ({ ...f, brand: '', product: '' }));
      })
      .catch(err => {
        console.error('Error fetching brands:', err);
        setBrands([]);
      });
  }, [form.category]);

  // Fetch products for selected category and brand
  useEffect(() => {
    if (!form.category || !form.brand) {
      setProducts([]);
      setForm(f => ({ ...f, product: '' }));
      return;
    }
    setLoadingProducts(true);
    axios.get('/api/brand-products', { params: { category: form.category, brand: form.brand } })
      .then(res => {
        // Filter out any undefined or null values and ensure we have valid product names
        const validProducts = (res.data.products || [])
          .filter(p => p && p.name && typeof p.name === 'string')
          .map(p => p.name);
        setProducts(validProducts);
        setForm(f => ({ ...f, product: '' }));
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setProducts([]);
      })
      .finally(() => setLoadingProducts(false));
  }, [form.category, form.brand]);

  // Fetch currency for selected origin country
  useEffect(() => {
    if (!form.origin) {
      setCurrency('');
      return;
    }
    axios.get('/api/countries').then(res => {
      const found = res.data.countries.find(c => c.name === form.origin);
      // For demo, use a static mapping (should be in DB for real app)
      const currencyMap = {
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
      };
      setCurrency(currencyMap[form.origin] || 'USD');
    });
  }, [form.origin]);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleProductChange = async (event, value) => {
    setForm({ ...form, product: value });
    // Fetch product cost if all fields are selected
    if (form.category && form.brand && value) {
      try {
        const res = await axios.get('/api/brand-products', {
          params: { category: form.category, brand: form.brand, name: value }
        });
        if (res.data.products && res.data.products.length > 0) {
          setForm(f => ({ ...f, productCost: res.data.products[0].cost }));
        }
      } catch (err) {
        // fallback: do not update cost
      }
    }
  };

  const handleOriginChange = (event, value) => {
    setForm({ ...form, origin: value });
  };

  const handleDestChange = (event, value) => {
    setForm({ ...form, dest: value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    navigate('/result', { state: form });
  };

  // Helper function to find closest match
  const findClosestMatch = (input, options) => {
    if (!input || !options || options.length === 0) return input;
    
    const normalizedInput = input.toLowerCase().trim();
    
    // Exact match
    const exactMatch = options.find(option => 
      option.toLowerCase() === normalizedInput
    );
    if (exactMatch) return exactMatch;
    
    // Contains match
    const containsMatch = options.find(option => 
      option.toLowerCase().includes(normalizedInput) || 
      normalizedInput.includes(option.toLowerCase())
    );
    if (containsMatch) return containsMatch;
    
    // Partial match (first word)
    const firstWord = normalizedInput.split(' ')[0];
    const partialMatch = options.find(option => 
      option.toLowerCase().includes(firstWord) || 
      firstWord.includes(option.toLowerCase())
    );
    if (partialMatch) return partialMatch;
    
    return input; // Return original if no match found
  };

  // Voice input handlers for each field
  const handleVoiceOrigin = (val) => {
    const matchedCountry = findClosestMatch(val, countries);
    setForm(f => ({ ...f, origin: matchedCountry }));
  };

  const handleVoiceDest = (val) => {
    const matchedCountry = findClosestMatch(val, countries);
    setForm(f => ({ ...f, dest: matchedCountry }));
  };

  const handleVoiceCategory = (val) => {
    const matchedCategory = findClosestMatch(val, categories);
    setForm(f => ({ ...f, category: matchedCategory }));
  };

  const handleVoiceBrand = (val) => {
    const matchedBrand = findClosestMatch(val, brands);
    setForm(f => ({ ...f, brand: matchedBrand }));
  };

  const handleVoiceProduct = async (val) => {
    const matchedProduct = findClosestMatch(val, products);
    setForm(f => ({ ...f, product: matchedProduct }));
    
    // Fetch product cost if all fields are selected (same logic as handleProductChange)
    if (form.category && form.brand && matchedProduct) {
      try {
        const res = await axios.get('/api/brand-products', {
          params: { category: form.category, brand: form.brand, name: matchedProduct }
        });
        if (res.data.products && res.data.products.length > 0) {
          setForm(f => ({ ...f, productCost: res.data.products[0].cost }));
        }
      } catch (err) {
        // fallback: do not update cost
        console.error('Error fetching product cost:', err);
      }
    }
  };

  const handleVoiceProductCost = (val) => {
    // Extract numbers from voice input and handle natural speech patterns
    const input = val.toLowerCase().trim();
    
    // Handle common number words
    const numberWords = {
      'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
      'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
      'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
      'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70,
      'eighty': 80, 'ninety': 90, 'hundred': 100, 'thousand': 1000
    };
    
    // First try to extract numbers directly
    const numbers = input.match(/\d+(\.\d+)?/g);
    if (numbers && numbers.length > 0) {
      setForm(f => ({ ...f, productCost: numbers[0] }));
      return;
    }
    
    // Handle number words like "fifty dollars"
    const words = input.split(' ');
    let result = '';
    let currentNumber = 0;
    let multiplier = 1;
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      
      if (numberWords[word] !== undefined) {
        if (numberWords[word] === 100) {
          multiplier = 100;
        } else if (numberWords[word] === 1000) {
          multiplier = 1000;
        } else {
          currentNumber = currentNumber * multiplier + numberWords[word];
          multiplier = 1;
        }
      } else if (word === 'dollars' || word === 'dollar' || word === 'bucks') {
        // End of number, set the result
        if (currentNumber > 0) {
          result = currentNumber.toString();
        }
      }
    }
    
    // If we found a number, set it
    if (result) {
      setForm(f => ({ ...f, productCost: result }));
    } else if (currentNumber > 0) {
      // If no "dollars" word but we have a number, use it
      setForm(f => ({ ...f, productCost: currentNumber.toString() }));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.background.default, py: 8 }}>
      <Box sx={{ position: 'absolute', top: 24, right: 32, zIndex: 10 }}>
        <IconButton onClick={colorMode.toggleColorMode} color="inherit">
          {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>
      </Box>
      
      <Paper elevation={4} sx={{ maxWidth: 500, mx: 'auto', p: 4, borderRadius: 4, boxShadow: 6 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h3" fontWeight={700} color="primary" gutterBottom>
            <PublicIcon sx={{ fontSize: 40, mr: 1, verticalAlign: 'middle' }} />
            TradeWise Estimator
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Instantly estimate your import costs, duties, and shipping for any product, anywhere.
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3} direction="column">
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Autocomplete
                  options={countries}
                  value={form.origin}
                  onChange={handleOriginChange}
                  getOptionLabel={(option) => option || ''}
                  renderInput={(params) => (
                    <TextField {...params} label={<><FlightTakeoffIcon sx={{ fontSize: 22, mr: 1, verticalAlign: 'middle' }} />Origin Country</>} margin="normal" required sx={{ fontSize: 18 }} />
                  )}
                  fullWidth
                  sx={{ mb: 1 }}
                />
                <VoiceSearch
                  onVoiceInput={handleVoiceOrigin}
                  isListening={listeningOrigin}
                  setIsListening={setListeningOrigin}
                  fieldName="origin"
                  disabled={false}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Autocomplete
                  options={countries}
                  value={form.dest}
                  onChange={handleDestChange}
                  getOptionLabel={(option) => option || ''}
                  renderInput={(params) => (
                    <TextField {...params} label={<><FlightLandIcon sx={{ fontSize: 22, mr: 1, verticalAlign: 'middle' }} />Destination Country</>} margin="normal" required sx={{ fontSize: 18 }} />
                  )}
                  fullWidth
                  sx={{ mb: 1 }}
                />
                <VoiceSearch
                  onVoiceInput={handleVoiceDest}
                  isListening={listeningDest}
                  setIsListening={setListeningDest}
                  fieldName="dest"
                  disabled={false}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  select
                  label={<><CategoryIcon sx={{ fontSize: 22, mr: 1, verticalAlign: 'middle' }} />Product Category</>}
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  required
                  sx={{ fontSize: 18, mb: 1 }}
                >
                  {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
                <VoiceSearch
                  onVoiceInput={handleVoiceCategory}
                  isListening={listeningCategory}
                  setIsListening={setListeningCategory}
                  fieldName="category"
                  disabled={false}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  select
                  label={<><StoreIcon sx={{ fontSize: 22, mr: 1, verticalAlign: 'middle' }} />Brand</>}
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  required
                  disabled={!brands.length}
                  sx={{ fontSize: 18, mb: 1 }}
                >
                  {brands.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                </TextField>
                <VoiceSearch
                  onVoiceInput={handleVoiceBrand}
                  isListening={listeningBrand}
                  setIsListening={setListeningBrand}
                  fieldName="brand"
                  disabled={!brands.length}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Autocomplete
                  options={products}
                  value={form.product}
                  onChange={handleProductChange}
                  getOptionLabel={(option) => option || ''}
                  renderInput={(params) => (
                    <TextField {...params} label={<><ShoppingCartIcon sx={{ fontSize: 22, mr: 1, verticalAlign: 'middle' }} />Product</>} margin="normal" required sx={{ fontSize: 18 }} />
                  )}
                  disabled={!form.brand || loadingProducts}
                  fullWidth
                  sx={{ mb: 1 }}
                />
                <VoiceSearch
                  onVoiceInput={handleVoiceProduct}
                  isListening={listeningProduct}
                  setIsListening={setListeningProduct}
                  fieldName="product"
                  disabled={!form.brand || loadingProducts}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  label={<><MonetizationOnIcon sx={{ fontSize: 22, mr: 1, verticalAlign: 'middle' }} />{`Product Cost (${currency || '$'})`}</>}
                  name="productCost"
                  type="number"
                  value={form.productCost}
                  onChange={handleChange}
                  fullWidth
                  margin="normal"
                  required
                  sx={{ fontSize: 18, mb: 1 }}
                />
                <VoiceSearch
                  onVoiceInput={handleVoiceProductCost}
                  isListening={listeningProductCost}
                  setIsListening={setListeningProductCost}
                  fieldName="productCost"
                  disabled={false}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Button type="submit" variant="contained" color="primary" fullWidth sx={{ py: 2, fontWeight: 700, fontSize: 20, borderRadius: 2, letterSpacing: 1, boxShadow: 3, transition: '0.2s', '&:hover': { background: '#1565c0' } }}>
                Estimate
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
} 