import { useState } from "react";

import AttentionStatus from "@/components/shared/face-analysis/attention-status.tsx";
import CameraFeed from "@/components/shared/face-analysis/camera-feed.tsx";
import EmotionScores from "@/components/shared/face-analysis/emotion-scores.tsx";
import { Button } from "@/components/ui/button";
import { useFaceTracking } from "@/hooks/face-tracking";

export default function FaceAnalysis() {
  const [isWebcamOn, setIsWebcamOn] = useState<boolean>(false);
  const { analytics, webcamRef } = useFaceTracking();

  const toggleWebcam = () => setIsWebcamOn((prev) => !prev);

  return (
    <div>
      <Button onClick={toggleWebcam} className="mb-4">
        {isWebcamOn ? "Finish" : "Start"} the Face Analysis
      </Button>
      <div className="grid grid-cols-2 grid-rows-2 gap-16">
        <CameraFeed
          emotion={analytics.emotion}
          headPose={analytics.headPose}
          isWebcamOn={isWebcamOn}
          webcamRef={webcamRef}
        />
        {isWebcamOn && (
          <>
            <AttentionStatus attention={analytics.attention} />
            <EmotionScores scores={analytics.emotionScores} />
          </>
        )}
      </div>
    </div>
  );
}
