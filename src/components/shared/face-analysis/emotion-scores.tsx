import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { EMOTIONS } from "@/hooks/face-tracking/constants.ts";
import type { EmotionScores } from "@/hooks/face-tracking/types.ts";
import { ucFirst } from "@/lib/utils.ts";

export interface EmotionScoresProps {
  scores: EmotionScores;
}

export default function EmotionScores({ scores }: EmotionScoresProps) {
  const emotions = [
    {
      key: EMOTIONS.HAPPY,
      className: {
        icon: "bg-green-400",
        progress: "**:data-[slot=progress-indicator]:bg-green-400",
      },
    },
    {
      key: EMOTIONS.NEUTRAL,
      className: {
        icon: "bg-indigo-400",
        progress: "**:data-[slot=progress-indicator]:bg-indigo-400",
      },
    },
    {
      key: EMOTIONS.SURPRISED,
      className: {
        icon: "bg-orange-400",
        progress: "**:data-[slot=progress-indicator]:bg-orange-400",
      },
    },
    {
      key: EMOTIONS.TIRED,
      className: {
        icon: "bg-violet-400",
        progress: "**:data-[slot=progress-indicator]:bg-violet-400",
      },
    },
    {
      key: EMOTIONS.NERVOUS,
      className: {
        icon: "bg-red-400",
        progress: "**:data-[slot=progress-indicator]:bg-red-400",
      },
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Emotion Scores</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-x-3">
          {emotions.map((emotion) => (
            <div
              className="flex items-center gap-x-1 text-xs font-medium"
              key={emotion.key}
            >
              <span
                className={`inline-block size-2 rounded-full ${emotion.className.icon}`}
              ></span>
              <span>{ucFirst(emotion.key)}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-4">
          {emotions.map((emotion) => (
            <Progress
              value={scores[emotion.key] * 100}
              className={`w-full ${emotion.className.progress}`}
            >
              <ProgressLabel className="text-xs">
                {ucFirst(emotion.key)}
              </ProgressLabel>
              <ProgressValue className="text-xs" />
            </Progress>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
