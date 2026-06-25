import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, IconButton, Box, Divider, Button, Fade } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';

const tips = [
  'Duties are taxes charged by the destination country.',
  'Courier cost includes fuel and border handling.',
  'Importing goods may require customs clearance.',
  'Shipping costs can vary by courier and delivery speed.',
  'Some products have special import restrictions.',
  'Tracking your shipment helps avoid delays.',
  'Proper documentation speeds up customs processing.',
  'Green couriers help reduce your carbon footprint.',
  'Total import cost = product + shipping + duty.',
  'Check for trade agreements to lower duties.',
  'HS codes classify products for customs.',
  'Insurance can protect your shipment in transit.',
  'Skill-building in trade helps rural businesses grow.',
];

function getRandomTipIndex(current) {
  let idx;
  do {
    idx = Math.floor(Math.random() * tips.length);
  } while (idx === current && tips.length > 1);
  return idx;
}

export default function TradeBuddyAssistant() {
  const [tipIndex, setTipIndex] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      handleNext();
    }, 8000);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [tipIndex]);

  const handleNext = () => {
    setShow(false);
    setTimeout(() => {
      setTipIndex((prev) => (prev + 1) % tips.length);
      setShow(true);
    }, 200);
  };

  const handleSurprise = () => {
    setShow(false);
    setTimeout(() => {
      setTipIndex((prev) => getRandomTipIndex(prev));
      setShow(true);
    }, 200);
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 32,
        left: 24,
        zIndex: 1300,
        width: 290,
        boxShadow: 8,
        borderRadius: 4,
        background: 'linear-gradient(135deg, #e3f2fd 60%, #fffde7 100%)',
        border: '2px solid #1976d2',
        color: 'text.primary',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        pointerEvents: 'auto',
        fontFamily: 'inherit',
      }}
      aria-label="TradeBuddy Learning Assistant"
      tabIndex={0}
    >
      <Card elevation={0} sx={{ borderRadius: 4, background: 'transparent', p: 0 }}>
        <CardContent sx={{ pb: 1, pt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EmojiEmotionsIcon color="primary" sx={{ fontSize: 32, mr: 1 }} />
            <Typography variant="subtitle1" fontWeight={700} color="primary">
              TradeBuddy says:
            </Typography>
          </Box>
          <Divider sx={{ mb: 1 }} />
          <Fade in={show} timeout={300}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', minHeight: 60 }}>
              <Box
                sx={{
                  background: '#fff',
                  borderRadius: '18px 18px 18px 4px',
                  px: 2,
                  py: 1.5,
                  boxShadow: 2,
                  border: '1px solid #90caf9',
                  fontSize: 16,
                  flex: 1,
                  position: 'relative',
                }}
                aria-live="polite"
              >
                <Typography variant="caption" color="secondary" sx={{ fontWeight: 600 }}>
                  Did you know?
                </Typography>
                <br />
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {tips[tipIndex]}
                </Typography>
              </Box>
            </Box>
          </Fade>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
            <Button
              size="small"
              variant="outlined"
              color="secondary"
              onClick={handleSurprise}
              aria-label="Surprise me with a random tip"
              tabIndex={0}
              sx={{ borderRadius: 2, fontWeight: 600 }}
            >
              Surprise me!
            </Button>
            <IconButton
              size="small"
              onClick={handleNext}
              aria-label="Next tip"
              tabIndex={0}
              sx={{ ml: 1, borderRadius: 2, background: '#e3f2fd', '&:hover': { background: '#bbdefb' } }}
            >
              <ArrowForwardIosIcon fontSize="small" />
            </IconButton>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
} 