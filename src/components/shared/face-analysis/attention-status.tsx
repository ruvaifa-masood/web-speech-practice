import {
  RiEmotionLine,
  RiEyeLine,
  RiFocus2Line,
  RiSmartphoneLine,
} from "@remixicon/react";

import { Badge } from "@/components/ui/badge.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import type { AttentionAnalysis } from "@/hooks/face-tracking/types.ts";

export interface AttentionStatusProps {
  attention: AttentionAnalysis;
}

export default function AttentionStatus({ attention }: AttentionStatusProps) {
  const items = [
    {
      label: "Face detected",
      value: attention.isFacePresent ? "Yes" : "No",
      icon: RiEmotionLine,
      isDestructive: !attention.isFacePresent,
    },
    {
      label: "Looking at camera",
      value: attention.isLookingAtCamera ? "Yes" : "Away",
      icon: RiEyeLine,
      isDestructive: !attention.isLookingAtCamera,
    },
    {
      label: "Head position",
      value: attention.isHeadTilted ? "Tilted" : "Fine",
      icon: RiFocus2Line,
      isDestructive: attention.isHeadTilted,
    },
    {
      label: "Phone distraction",
      value: attention.hasPhoneDistraction ? "Yes" : "No",
      icon: RiSmartphoneLine,
      isDestructive: attention.hasPhoneDistraction,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attention Status</CardTitle>
      </CardHeader>
      <CardContent>
        {items.map((item) => (
          <Item key={item.label}>
            <ItemMedia>
              <item.icon className="size-5" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="flex w-full items-center justify-between">
                <span>{item.label}</span>
                <Badge variant={item.isDestructive ? "destructive" : "default"}>
                  {item.value}
                </Badge>
              </ItemTitle>
            </ItemContent>
          </Item>
        ))}
      </CardContent>
    </Card>
  );
}
