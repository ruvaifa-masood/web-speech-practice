import { useEffect, useRef, useState } from "react";

export function useSpeechRecognition() {
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.error("Web Speech API is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.lang = "en-US";
    recognition.interimResults = true;

    recognition.addEventListener("start", () => {
      setIsListening(true);
    });

    recognition.addEventListener("end", () => {
      setIsListening(false);
    });

    recognition.addEventListener("result", (e) => {
      const transcript = Array.from(e.results)
        .map((result) => result[0].transcript)
        .join("");

      setTranscript(transcript);
    });

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, []);

  const start = () => {
    if (!isListening) recognitionRef.current?.start();
  };

  const stop = () => {
    if (isListening) recognitionRef.current?.stop();
  };

  return { isListening, transcript, start, stop };
}
