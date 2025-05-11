"use client";

import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";
import AiOutputCard from "@/components/AiOutputCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RotateCw } from "lucide-react";
import type { ChangeEvent } from "react";

interface StepFlipProps {
  flipResult: ReframeThoughtOutput;
  userValues: string;
  onUserValuesChange: (values: string) => void;
  isProcessingNextStep: boolean; // To disable input if the main page is processing the AI call for this step
}

export default function StepFlip({ flipResult, userValues, onUserValuesChange, isProcessingNextStep }: StepFlipProps) {
  
  const handleValuesChange = (event: ChangeEvent<HTMLInputElement>) => {
    onUserValuesChange(event.target.value);
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl text-primary">
          <RotateCw className="w-7 h-7" />
          Step 4: Flip Your Thought
        </CardTitle>
        <CardDescription>
          The AI will help reframe your thought into a more constructive and values-aligned perspective. 
          Optionally, list some of your core values below to guide the AI.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="userValues">Your Core Values (optional, comma-separated)</Label>
          <Input
            id="userValues"
            placeholder="e.g., Growth, Connection, Authenticity"
            value={userValues}
            onChange={handleValuesChange}
            className="text-base"
            aria-label="Enter your core values"
            disabled={isProcessingNextStep || !!flipResult} // Disable if processing or result is already shown
          />
           <p className="text-xs text-muted-foreground">
            Providing values helps the AI tailor the reframed thought. If left blank, general positive values will be considered.
          </p>
        </div>
        
        {isProcessingNextStep && !flipResult && <p className="text-sm text-muted-foreground text-center">AI is generating a reframed thought...</p>}

        {flipResult && (
          <AiOutputCard title="Reframed Thought" icon={RotateCw}>
            <p className="text-lg font-semibold mb-2 whitespace-pre-wrap">{flipResult.reframedThought}</p>
            {flipResult.nextAction && (
                 <div>
                    <h4 className="font-semibold mt-4 mb-1 text-foreground/90">Initial Suggested Action:</h4>
                    <p className="text-sm whitespace-pre-wrap">{flipResult.nextAction}</p>
                </div>
            )}
          </AiOutputCard>
        )}
      </CardContent>
    </Card>
  );
}
