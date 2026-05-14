import type { EMOTIONS } from "@/hooks/face-tracking/constants.ts";

export type Emotion = (typeof EMOTIONS)[keyof typeof EMOTIONS];

export type HorizontalGaze = "left" | "center" | "right";
export type VerticalGaze = "up" | "center" | "down";

export type EmotionScores = Record<Emotion, number>;

export interface GazeAnalysis {
  horizontal: HorizontalGaze;
  vertical: VerticalGaze;
  // True when both iris centers are roughly centered within their eye sockets
  isLookingAtCamera: boolean;
  // Raw iris ratios [0–1]
  // 0 = far left/up of eye socket, 1 = far right/down of eye socket
  // Approx 0.5 means centered / looking straight at camera
  rawHorizontalRatio: number;
  rawVerticalRatio: number;
}

export interface HeadPose {
  // negative = turned left, positive = turned right
  yaw: number;
  // negative = tilted down, positive = tilted up
  pitch: number;
  // negative = right tilt, positive = left tilt
  roll: number;
}

export interface AttentionAnalysis {
  // At least one face is detected in the frame
  isFacePresent: boolean;
  // The person is oriented toward the camera with no meaningful
  // yaw/pitch deviation and iris gaze is roughly centered
  isLookingAtCamera: boolean;
  // Head turned more than yaw threshold or pitched more than
  // pitch threshold away from the camera axis
  isLookingAway: boolean;
  // Roll angle exceeds roll threshold and the head is noticeably
  // tilted sideways
  isHeadTilted: boolean;
  // Phone/Downward distraction:
  // The chin is pitched significantly downward (reading a phone in
  // the lap / on the desk) and the user is not looking at the camera
  hasPhoneDistraction: boolean;
}

export interface FaceTrackingAnalytics {
  isLoading: boolean;
  error: string | null;
  attention: AttentionAnalysis;
  gaze: GazeAnalysis;
  emotion: Emotion;
  emotionScores: EmotionScores;
  headPose: HeadPose;
}
