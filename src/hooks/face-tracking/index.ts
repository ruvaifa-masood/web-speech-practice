import {
  FaceLandmarker,
  type FaceLandmarkerResult,
} from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import type Webcam from "react-webcam";

import { THRESHOLDS } from "@/hooks/face-tracking/constants.ts";
import {
  computeEmotion,
  computeGaze,
  computeHeadPose,
  createFaceLandmarker,
} from "@/hooks/face-tracking/helpers.ts";
import type { FaceTrackingAnalytics } from "@/hooks/face-tracking/types.ts";

const DEFAULT_ANALYTICS: FaceTrackingAnalytics = {
  isLoading: true,
  error: null,
  attention: {
    isFacePresent: false,
    isLookingAtCamera: false,
    isLookingAway: true,
    isHeadTilted: false,
    hasPhoneDistraction: false,
  },
  gaze: {
    isLookingAtCamera: false,
    horizontal: "center",
    vertical: "center",
    rawHorizontalRatio: 0.5,
    rawVerticalRatio: 0.5,
  },
  emotion: "neutral",
  emotionScores: { happy: 0, neutral: 1, surprised: 0, tired: 0, nervous: 0 },
  headPose: { yaw: 0, pitch: 0, roll: 0 },
};

export function useFaceTracking() {
  const webcamRef = useRef<Webcam>(null);
  const modelRef = useRef<FaceLandmarker>(null);
  const rafRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);

  const [analytics, setAnalytics] =
    useState<FaceTrackingAnalytics>(DEFAULT_ANALYTICS);

  useEffect(() => {
    let cancelled = false;

    const initAndLoop = async () => {
      try {
        const landmarker = await createFaceLandmarker();

        if (cancelled) {
          landmarker.close();
          return;
        }

        modelRef.current = landmarker;
        setAnalytics((prevState) => ({ ...prevState, isLoading: false }));
      } catch (error) {
        if (!cancelled) {
          setAnalytics((prevState) => ({
            ...prevState,
            isLoading: false,
            error: error instanceof Error ? error.message : String(error),
          }));
        }
        return;
      }

      const tick = () => {
        rafRef.current = requestAnimationFrame(tick);

        if (cancelled) return;

        const model = modelRef.current;
        const video = webcamRef.current?.video;

        if (
          !model ||
          !video ||
          video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
          video.currentTime === lastVideoTimeRef.current
        ) {
          return;
        }

        lastVideoTimeRef.current = video.currentTime;

        let result: FaceLandmarkerResult;

        try {
          result = model.detectForVideo(video, performance.now());
        } catch {
          return;
        }

        if (!result.faceLandmarks?.length) {
          setAnalytics((prevState) => ({
            ...prevState,
            attention: {
              isFacePresent: false,
              isLookingAtCamera: false,
              isLookingAway: true,
              isHeadTilted: false,
              hasPhoneDistraction: false,
            },
          }));
          return;
        }

        const landmarks = result.faceLandmarks[0];
        const blendshapeCategories =
          result.faceBlendshapes?.[0]?.categories ?? [];

        const headPose = computeHeadPose(landmarks);
        const gaze = computeGaze(landmarks);
        const { emotion, scores } = computeEmotion(blendshapeCategories);

        const isLookingAway =
          Math.abs(headPose.yaw) > THRESHOLDS.YAW ||
          Math.abs(headPose.pitch) > THRESHOLDS.PITCH;
        const isHeadTilted = Math.abs(headPose.roll) > THRESHOLDS.ROLL;
        const isLookingAtCamera = !isLookingAway && gaze.isLookingAtCamera;
        const hasPhoneDistraction =
          headPose.pitch < THRESHOLDS.PHONE_PITCH && !isLookingAtCamera;

        setAnalytics({
          isLoading: false,
          error: null,
          attention: {
            isFacePresent: true,
            isLookingAway,
            isLookingAtCamera,
            isHeadTilted,
            hasPhoneDistraction,
          },
          gaze,
          emotion,
          emotionScores: scores,
          headPose,
        });
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    initAndLoop().then();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      modelRef.current?.close();
      modelRef.current = null;
    };
  }, []);

  return { analytics, webcamRef };
}
