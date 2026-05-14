import type { RefObject } from "react";
import Webcam from "react-webcam";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import type { Emotion, HeadPose } from "@/hooks/face-tracking/types.ts";
import { ucFirst } from "@/lib/utils.ts";

export interface CameraFeedProps {
  emotion: Emotion;
  headPose: HeadPose;
  webcamRef: RefObject<Webcam | null>;
  isWebcamOn: boolean;
}

export default function CameraFeed({
  emotion,
  headPose,
  webcamRef,
  isWebcamOn,
}: CameraFeedProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Camera Feed</span>
          {isWebcamOn && <Badge>Live</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-y-2">
          {isWebcamOn ? (
            <>
              <Webcam
                ref={webcamRef}
                mirrored={true}
                audio={false}
                className="rounded-xl"
                videoConstraints={{
                  width: 300,
                  height: 300,
                  facingMode: "user",
                }}
              />
              <Badge>{ucFirst(emotion)}</Badge>
              <div className="mt-2 flex w-fit items-center gap-x-1 self-start rounded-full bg-neutral-700/60 px-2 py-0.5 text-[10px] text-white uppercase">
                <span>Yaw {headPose.yaw.toFixed(1)}&deg;</span>
                <span></span>
                <span>Pitch {headPose.pitch.toFixed(1)}&deg;</span>
                <span></span>
                <span>Roll {headPose.roll.toFixed(1)}&deg;</span>
              </div>
            </>
          ) : (
            <div className="size-75 rounded-xl border border-neutral-200 bg-neutral-100"></div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
