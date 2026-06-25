import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, Alert } from '@mui/material';
import { fallbackDuties, globalDefaultDuty } from '../fallbackDuties';

export default function DutyEstimator() {
  const [products, setProducts] = useState([]);
  const [duties, setDuties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProductsAndDuties = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch products from backend
        const res = await axios.get('/api/products');
        const productList = res.data.products || [];
        setProducts(productList);
        // For each product, call /api/tariff
        const promises = productList.map(product =>
          axios.get('/api/tariff', {
            params: {
              reporter: product.origin,
              partner: product.destination,
              hs6: product.hs6,
              year: product.year,
              cif: product.cif
            }
          })
          .then(resp => {
            let rate = resp.data.rate;
            // Fallback logic
            if (!rate || rate === 0) {
              const dest = product.destination;
              const orig = product.origin;
              const hs6 = product.hs6;
              rate =
                fallbackDuties?.[dest]?.[orig]?.[hs6] ??
                globalDefaultDuty;
            }
            const dutyAmount = (rate * product.cif) / 100;
            return {
              id: product._id || product.id || product.name,
              origin: product.origin,
              destination: product.destination,
              hs6: product.hs6,
              year: product.year,
              cif: product.cif,
              rate,
              dutyAmount
            };
          })
          .catch(err => {
            // On error, fallback as well
            const dest = product.destination;
            const orig = product.origin;
            const hs6 = product.hs6;
            const rate =
              fallbackDuties?.[dest]?.[orig]?.[hs6] ??
              globalDefaultDuty;
            const dutyAmount = (rate * product.cif) / 100;
            return {
              id: product._id || product.id || product.name,
              origin: product.origin,
              destination: product.destination,
              hs6: product.hs6,
              year: product.year,
              cif: product.cif,
              rate,
              dutyAmount,
              error: err.response?.data?.error || 'Failed to fetch duty. Fallback used.'
            };
          })
        );
        const results = await Promise.all(promises);
        setDuties(results);
      } catch (err) {
        setError('Failed to fetch products.');
      } finally {
        setLoading(false);
      }
    };
    fetchProductsAndDuties();
  }, []);

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>Import Duty Estimator</Typography>
      {loading && <CircularProgress sx={{ my: 4 }} />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product ID</TableCell>
                <TableCell>Origin</TableCell>
                <TableCell>Destination</TableCell>
                <TableCell>HS Code</TableCell>
                <TableCell>CIF Value</TableCell>
                <TableCell>Duty Rate (%)</TableCell>
                <TableCell>Duty Amount</TableCell>
                <TableCell>Error</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {duties.map((row, idx) => (
                <TableRow key={row.id || idx}>
                  <TableCell>{row.id}</TableCell>
                  <TableCell>{row.origin}</TableCell>
                  <TableCell>{row.destination}</TableCell>
                  <TableCell>{row.hs6}</TableCell>
                  <TableCell>{row.cif}</TableCell>
                  <TableCell>{row.rate !== undefined ? row.rate : '-'}</TableCell>
                  <TableCell>{row.dutyAmount !== undefined ? row.dutyAmount : '-'}</TableCell>
                  <TableCell>{row.error || ''}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
} 