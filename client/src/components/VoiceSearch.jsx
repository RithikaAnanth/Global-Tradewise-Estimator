import React, { useState, useEffect, useRef } from 'react';
import { 
  IconButton, 
  Tooltip, 
  Box, 
  Typography, 
  Chip,
  Fade,
  CircularProgress,
  Alert
} from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import StopIcon from '@mui/icons-material/Stop';

const VoiceSearch = ({ 
  onVoiceInput, 
  isListening = false, 
  setIsListening, 
  fieldName = 'voice',
  disabled = false 
}) => {
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
    } else {
      setIsSupported(false);
      setError('Speech recognition not supported in this browser');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const createRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsListening(true);
      setError('');
      setTranscript('');
    };

    recognition.onresult = (event) => {
      console.log('Speech recognition result:', event);
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        console.log(`Result ${i}:`, transcript, 'isFinal:', event.results[i].isFinal);
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const fullTranscript = finalTranscript + interimTranscript;
      setTranscript(fullTranscript);
      
      if (finalTranscript) {
        console.log('Final transcript:', finalTranscript);
        onVoiceInput(finalTranscript.trim());
        // Stop after getting final result
        setTimeout(() => {
          if (recognitionRef.current) {
            recognitionRef.current.stop();
          }
        }, 500);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error, event);
      let errorMessage = 'Speech recognition error';
      
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please try again.';
          break;
        case 'audio-capture':
          errorMessage = 'Microphone not found or not accessible.';
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Please allow microphone access.';
          break;
        case 'network':
          errorMessage = 'Network error. Please check your connection.';
          break;
        case 'aborted':
          errorMessage = 'Speech recognition was aborted.';
          break;
        case 'service-not-allowed':
          errorMessage = 'Speech recognition service not allowed.';
          break;
        default:
          errorMessage = `Error: ${event.error}`;
      }
      
      setError(errorMessage);
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');
      setIsListening(false);
    };

    return recognition;
  };

  const startListening = () => {
    if (isListening) return;
    
    try {
      // Stop any existing recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      // Create new recognition instance
      const recognition = createRecognition();
      if (!recognition) {
        setError('Failed to create speech recognition');
        return;
      }
      
      recognitionRef.current = recognition;
      recognition.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setError('Failed to start voice recognition');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isSupported) {
    return (
      <Tooltip title="Voice recognition not supported">
        <span>
          <IconButton disabled>
            <MicOffIcon />
          </IconButton>
        </span>
      </Tooltip>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Tooltip title={isListening ? 'Stop listening' : 'Start voice input'}>
        <IconButton
          onClick={handleToggleListening}
          disabled={disabled}
          color={isListening ? 'error' : 'primary'}
          sx={{
            backgroundColor: isListening ? 'error.main' : 'transparent',
            color: isListening ? 'white' : 'inherit',
            '&:hover': {
              backgroundColor: isListening ? 'error.dark' : 'action.hover',
            },
            transition: 'all 0.2s ease-in-out',
            animation: isListening ? 'pulse 1.5s infinite' : 'none',
            '@keyframes pulse': {
              '0%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.1)' },
              '100%': { transform: 'scale(1)' },
            },
          }}
        >
          {isListening ? <StopIcon /> : <MicIcon />}
        </IconButton>
      </Tooltip>
      
      {isListening && (
        <Fade in={isListening}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={16} color="error" />
            <Typography variant="caption" color="error.main">
              Listening...
            </Typography>
          </Box>
        </Fade>
      )}
      
      {transcript && !isListening && (
        <Fade in={!!transcript}>
          <Chip 
            label={`"${transcript}"`} 
            size="small" 
            color="primary" 
            variant="outlined"
            onDelete={() => setTranscript('')}
          />
        </Fade>
      )}
      
      {error && (
        <Alert severity="error" sx={{ fontSize: '0.75rem', py: 0 }}>
          {error}
        </Alert>
      )}
    </Box>
  );
};

export default VoiceSearch; 