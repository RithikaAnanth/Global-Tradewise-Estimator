// Fallback duty rates for (destination, origin, hs6) combinations
// Example HS6 codes: 847130 (laptops), 610910 (t-shirts)
// You can expand this as needed

const fallbackDuties = {
  USA: {
    CHN: { '847130': 5, '610910': 12 },
    IND: { '847130': 6, '610910': 10 },
  },
  DEU: {
    CHN: { '847130': 4, '610910': 11 },
    IND: { '847130': 7, '610910': 9 },
  },
  // ... add more country pairs and products as needed
};

// Global default fallback rate (in percent)
const globalDefaultDuty = 10;

export { fallbackDuties, globalDefaultDuty }; 