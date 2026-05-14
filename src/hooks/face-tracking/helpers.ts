import {
  type Category,
  DrawingUtils,
  FaceLandmarker,
  FilesetResolver,
  type NormalizedLandmark
} from "@mediapipe/tasks-vision";
import type Webcam from "react-webcam";

import { FACE_MODEL_URL, LANDMARKS, MEDIAPIPE_WASM_URL, THRESHOLDS } from "@/hooks/face-tracking/constants.ts";
import type {
  Emotion,
  EmotionScores,
  GazeAnalysis,
  HeadPose,
  HorizontalGaze,
  VerticalGaze
} from "@/hooks/face-tracking/types.ts";

export function computeHeadPose(landmarks: NormalizedLandmark[]): HeadPose {
  const nose = landmarks[LANDMARKS.NOSE_TIP];
  const chin = landmarks[LANDMARKS.CHIN];
  const forehead = landmarks[LANDMARKS.FOREHEAD];

  const leftCheek = landmarks[LANDMARKS.LEFT_CHEEK];
  const rightCheek = landmarks[LANDMARKS.RIGHT_CHEEK];

  const leftEyeOuter = landmarks[LANDMARKS.LEFT_EYE_OUTER];
  const rightEyeOuter = landmarks[LANDMARKS.RIGHT_EYE_OUTER];

  // Yaw: nose horizontal offset from face center,
  // normalized to half face-width
  const faceCenterX = (leftCheek.x + rightCheek.x) / 2;
  const halfWidth = Math.max((rightCheek.x - leftCheek.x) / 2, 0.001);
  const yaw = ((nose.x - faceCenterX) / halfWidth) * 45;

  // Pitch: nose vertical offset from face center,
  // normalized to half face-height
  const faceCenterY = (forehead.y + chin.y) / 2;
  const halfHeight = Math.max((chin.y - forehead.y) / 2, 0.001);
  const pitch = -((nose.y - faceCenterY) / halfHeight) * 30;

  // Roll: angle of the line connecting the two eye outer corners
  const dx = rightEyeOuter.x - leftEyeOuter.x;
  const dy = rightEyeOuter.y - leftEyeOuter.y;
  const roll = Math.atan2(dy, dx) * (180 / Math.PI);

  return { yaw, pitch, roll };
}

export function computeGaze(landmarks: NormalizedLandmark[]): GazeAnalysis {
  const leftIris = landmarks[LANDMARKS.LEFT_IRIS];
  const rightIris = landmarks[LANDMARKS.RIGHT_IRIS];

  // Horizontal ratio
  const leftEyeInner = landmarks[LANDMARKS.LEFT_EYE_INNER];
  const leftEyeOuter = landmarks[LANDMARKS.LEFT_EYE_OUTER];

  const rightEyeInner = landmarks[LANDMARKS.RIGHT_EYE_INNER];
  const rightEyeOuter = landmarks[LANDMARKS.RIGHT_EYE_OUTER];

  const leftEyeWidth = Math.abs(leftEyeInner.x - leftEyeOuter.x) || 0.001;
  const rightEyeWidth = Math.abs(rightEyeOuter.x - rightEyeInner.x) || 0.001;

  const leftHorizontalRatio =
    (leftIris.x - Math.min(leftEyeOuter.x, leftEyeInner.x)) / leftEyeWidth;
  const rightHorizontalRatio =
    (rightIris.x - Math.min(rightEyeInner.x, rightEyeOuter.x)) / rightEyeWidth;
  const horizontalRatio = (leftHorizontalRatio + rightHorizontalRatio) / 2;

  // Vertical ratio
  const leftEyeTop = landmarks[LANDMARKS.LEFT_EYE_TOP];
  const leftEyeBottom = landmarks[LANDMARKS.LEFT_EYE_BOTTOM];
  const rightEyeTop = landmarks[LANDMARKS.RIGHT_EYE_TOP];
  const rightEyeBottom = landmarks[LANDMARKS.RIGHT_EYE_BOTTOM];

  const leftEyeHeight = Math.abs(leftEyeBottom.y - leftEyeTop.y) || 0.001;
  const rightEyeHeight = Math.abs(rightEyeBottom.y - rightEyeTop.y) || 0.001;

  const leftVerticalRatio = (leftIris.y - leftEyeTop.y) / leftEyeHeight;
  const rightVerticalRatio = (rightIris.y - rightEyeTop.y) / rightEyeHeight;
  const verticalRatio = (leftVerticalRatio + rightVerticalRatio) / 2;

  // Classification
  const horizontalCenter = 0.5;
  const verticalCenter = 0.5;

  const horizontalGaze: HorizontalGaze =
    horizontalRatio < horizontalCenter - THRESHOLDS.GAZE_CENTER_MARGIN
      ? "left"
      : horizontalRatio > horizontalCenter + THRESHOLDS.GAZE_CENTER_MARGIN
        ? "right"
        : "center";

  const verticalGaze: VerticalGaze =
    verticalRatio < verticalCenter - THRESHOLDS.GAZE_CENTER_MARGIN
      ? "up"
      : verticalRatio > verticalCenter + THRESHOLDS.GAZE_CENTER_MARGIN
        ? "down"
        : "center";

  return {
    isLookingAtCamera: horizontalGaze === "center" && verticalGaze === "center",
    horizontal: horizontalGaze,
    vertical: verticalGaze,
    rawHorizontalRatio: horizontalRatio,
    rawVerticalRatio: verticalRatio,
  };
}

export function computeEmotion(categories: Category[]) {
  const blendshape = (name: string) => {
    return categories.find((c) => c.categoryName === name)?.score ?? 0;
  };

  // Happy: symmetric smile lifts mouth corners
  const happy =
    (blendshape("mouthSmileLeft") + blendshape("mouthSmileRight")) / 2;

  // Surprised: eyes go wide, jaw drops
  const surprised =
    ((blendshape("eyeWideLeft") + blendshape("eyeWideRight")) / 2) * 0.5 +
    blendshape("jawOpen") * 0.5;

  // Tired: eyelids heavy (partial blink + downward gaze)
  const tired =
    ((blendshape("eyeBlinkLeft") + blendshape("eyeBlinkRight")) / 2) * 0.55 +
    ((blendshape("eyeLookDownLeft") + blendshape("eyeLookDownRight")) / 2) *
      0.45;

  // Nervous: brow furrow, tight lips, inner brow raised (worry crease)
  const nervous =
    ((blendshape("browDownLeft") + blendshape("browDownRight")) / 2) * 0.35 +
    blendshape("browInnerUp") * 0.35 +
    ((blendshape("mouthPressLeft") + blendshape("mouthPressRight")) / 2) * 0.3;

  // Neutral: scaled by how much the other four are absent
  const maxEmotion = Math.max(happy, surprised, tired, nervous);
  const neutral = Math.max(0, 1 - maxEmotion * 1.5);

  const scores: EmotionScores = { happy, neutral, surprised, tired, nervous };

  // Pick highest scoring emotion
  const emotion = (Object.entries(scores) as [Emotion, number][]).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
  )[0];

  return { scores, emotion };
}

export async function createFaceLandmarker() {
  const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

  return await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: FACE_MODEL_URL,
      delegate: "GPU",
    },
    runningMode: "VIDEO",
    numFaces: 1,
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true,
  });
}

export function drawFaceMesh(
  isMirrored: boolean,
  canvas: HTMLCanvasElement,
  webcam: Webcam,
  landmarks: NormalizedLandmark[],
) {
  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  const video = webcam.video;

  if (!video) return;

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  canvas.style.width = `${video.clientWidth}px`;
  canvas.style.height = `${video.clientHeight}px`;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const transformedLandmarks = landmarks.map((landmark) => ({
    ...landmark,
    x: isMirrored ? 1 - landmark.x : landmark.x,
  }));

  const drawingUtils = new DrawingUtils(ctx);

  drawingUtils.drawConnectors(
    transformedLandmarks,
    FaceLandmarker.FACE_LANDMARKS_TESSELATION,
    {
      color: "#5dfc73",
      lineWidth: 1,
    },
  );
}
