"use client";

import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";
import AiOutputCard from "@/components/AiOutputCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RotateCw } from "lucide-react";
import type { ChangeEvent } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";

interface StepFlipProps {
  flipResult: ReframeThoughtOutput | null; // Can be null initially
  userValues: string;
  onUserValuesChange: (values: string) => void;
  isProcessingNextStep: boolean; // True if AI for Flip is running
}

export default function StepFlip({ flipResult, userValues, onUserValuesChange, isProcessingNextStep }: StepFlipProps) {
  
  const handleValuesChange = (event: ChangeEvent<HTMLInputElement>) => {
    onUserValuesChange(event.target.value);
  };

  return (
    <div className="w-full"> {/* Removed Card to be consistent with page structure */}
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <RotateCw className="w-7 h-7" />
          Step 4: Flip Your Thought
        </h2>
        <p className="text-muted-foreground">
          The AI will help reframe your thought into a more constructive and values-aligned perspective. 
          Optionally, list some of your core values below to guide the AI.
        </p>
      </div>
      <div className="space-y-6">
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
        
        {isProcessingNextStep && !flipResult && <LoadingSpinner text="AI is generating a reframed thought..." />}

        {flipResult && (
          <AiOutputCard title="Reframed Thought" icon={RotateCw} className="mt-6">
            <p className="text-lg font-semibold mb-2 whitespace-pre-wrap">{flipResult.reframedThought}</p>
            {flipResult.nextAction && (
                 <div>
                    <h4 className="font-semibold mt-4 mb-1 text-foreground/90">Initial Suggested Action:</h4>
                    <p className="text-sm whitespace-pre-wrap">{flipResult.nextAction}</p>
                </div>
            )}
          </AiOutputCard>
        )}
        {!flipResult && !isProcessingNextStep && (
          <div className="text-center text-muted-foreground p-4 border border-dashed rounded-md">
            Click "Generate Reframed Thought" below to proceed.
          </div>
        )}
      </div>
    </div>
  );
}

