import { RiMicFill, RiStopCircleFill } from "@remixicon/react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";

export default function Transcript() {
  const { transcript, listening, browserSupportsSpeechRecognition } =
    useSpeechRecognition();

  const startListening = () => {
    return SpeechRecognition.startListening({
      continuous: true,
      language: "en-US",
    });
  };

  const stopListening = () => SpeechRecognition.stopListening();

  return (
    <div className="max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Voice to Text</CardTitle>
        </CardHeader>
        <CardContent>
          {browserSupportsSpeechRecognition ? (
            <>
              <p className="mb-4">
                Press the below button to start recording your voice and
                converting it into the text in real-time.
              </p>
              {listening ? (
                <Button onClick={stopListening}>
                  <RiStopCircleFill />
                  <span>Stop Listening...</span>
                </Button>
              ) : (
                <Button onClick={startListening}>
                  <RiMicFill />
                  <span>Listen</span>
                </Button>
              )}
              {transcript && <p className="mt-4">{transcript}</p>}
            </>
          ) : (
            <p>Your browser does not support Web Speech API.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
