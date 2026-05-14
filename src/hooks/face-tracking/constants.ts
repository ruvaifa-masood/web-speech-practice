// URLs
export const FACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

export const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm";

// Emotions
export const EMOTIONS = {
  HAPPY: "happy",
  NEUTRAL: "neutral",
  SURPRISED: "surprised",
  TIRED: "tired",
  NERVOUS: "nervous",
} as const;

// Thresholds
export const THRESHOLDS = {
  // Head-pose (degrees)
  YAW: 22,
  PITCH: 18,
  ROLL: 15,
  // Iris ratio: 0.5 = dead center, this margin means ±15% from center
  GAZE_CENTER_MARGIN: 0.15,
  // Severe pitch-down for phone-distraction
  PHONE_PITCH: -20,
} as const;

// Landmarks
export const LANDMARKS = {
  // Irises
  LEFT_IRIS: 468,
  RIGHT_IRIS: 473,
  // Eye corners (for iris ratio computation)
  LEFT_EYE_INNER: 133,
  LEFT_EYE_OUTER: 33,
  RIGHT_EYE_INNER: 362,
  RIGHT_EYE_OUTER: 263,
  // Eyelids (top & bottom) for vertical gaze ratio
  LEFT_EYE_TOP: 159,
  LEFT_EYE_BOTTOM: 145,
  RIGHT_EYE_TOP: 386,
  RIGHT_EYE_BOTTOM: 374,
  // Face geometry anchors
  NOSE_TIP: 1,
  FOREHEAD: 10,
  CHIN: 175,
  LEFT_CHEEK: 234,
  RIGHT_CHEEK: 454,
} as const;
