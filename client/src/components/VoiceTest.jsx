import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';

const VoiceTest = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
    } else {
      setIsSupported(false);
      setError('Speech recognition not supported');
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
      console.log('Test: Speech recognition started');
      setIsListening(true);
      setError('');
      setTranscript('');
    };

    recognition.onresult = (event) => {
      console.log('Test: Speech recognition result:', event);
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript + interimTranscript);
    };

    recognition.onerror = (event) => {
      console.error('Test: Speech recognition error:', event.error);
      setError(`Error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('Test: Speech recognition ended');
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
      console.error('Test: Error starting recognition:', error);
      setError('Failed to start recognition');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  return (
    <Paper sx={{ p: 2, m: 2, maxWidth: 400 }}>
      <Typography variant="h6" gutterBottom>
        Voice Recognition Test
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Supported: {isSupported ? 'Yes' : 'No'}
      </Typography>
      <Box sx={{ mb: 2 }}>
        <Button
          variant="contained"
          onClick={isListening ? stopListening : startListening}
          disabled={!isSupported}
          sx={{ mr: 1 }}
        >
          {isListening ? 'Stop' : 'Start'} Listening
        </Button>
      </Box>
      {isListening && (
        <Typography variant="body2" color="primary">
          Listening...
        </Typography>
      )}
      {transcript && (
        <Typography variant="body1" sx={{ mt: 1 }}>
          Transcript: "{transcript}"
        </Typography>
      )}
      {error && (
        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
          {error}
        </Typography>
      )}
    </Paper>
  );
};

export default VoiceTest; 