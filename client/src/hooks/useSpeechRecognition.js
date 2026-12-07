import { useCallback, useEffect, useRef, useState } from 'react';

const getSpeechRecognition = () => window.SpeechRecognition || window.webkitSpeechRecognition;

/**
 * Browser speech-to-text (Web Speech API), shared by the home search and the chat input.
 *
 * @param {object} options
 * @param {(transcript: string) => void} options.onTranscript  Called with the full transcript so far.
 * @param {boolean} [options.continuous]   Keep listening after a pause instead of stopping.
 * @param {() => void} [options.onUnsupported]  Called when the browser has no speech recognition.
 * @param {(error: string) => void} [options.onError]  Called for real errors (not silence or a manual stop).
 */
export function useSpeechRecognition({ onTranscript, continuous = false, onUnsupported, onError }) {
  const recognitionRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsRecording(false);
  }, []);

  // Stop listening when the component unmounts.
  useEffect(() => stop, [stop]);

  const start = () => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      onUnsupported?.();
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';
    recognitionRef.current = recognition;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event) => {
      // Rebuild from every result so earlier final phrases are kept.
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) transcript += event.results[i][0].transcript;
      onTranscript(transcript);
    };
    recognition.onerror = (event) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') onError?.(event.error);
      stop();
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setIsRecording(false);
    };
    recognition.start();
  };

  const toggle = () => (isRecording ? stop() : start());

  return { isRecording, start, stop, toggle };
}
