"use client";

import type { SuggestActionOutput } from "@/ai/flows/action-suggestion";
import AiOutputCard from "@/components/AiOutputCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare } from "lucide-react";

interface StepTryProps {
  tryResult: SuggestActionOutput;
}

export default function StepTry({ tryResult }: StepTryProps) {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl text-primary">
          <CheckSquare className="w-7 h-7" />
          Step 5: Try a New Action
        </CardTitle>
        <CardDescription>
          Based on your reframed thought, the AI suggests a grounded next action or anchor behavior.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AiOutputCard title="Suggested Action" icon={CheckSquare}>
          <p className="text-lg whitespace-pre-wrap">{tryResult.action}</p>
        </AiOutputCard>
      </CardContent>
    </Card>
  );
}
