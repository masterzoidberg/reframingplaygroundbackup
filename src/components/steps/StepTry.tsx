"use client";

import type { SuggestActionOutput } from "@/ai/flows/action-suggestion";
import AiOutputCard from "@/components/AiOutputCard";
import { CheckSquare } from "lucide-react";

interface StepTryProps {
  tryResult: SuggestActionOutput;
}

export default function StepTry({ tryResult }: StepTryProps) {
  return (
    <div className="w-full"> {/* Removed Card to be consistent with page structure */}
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <CheckSquare className="w-7 h-7" />
          Step 5: Try a New Action
        </h2>
        <p className="text-muted-foreground">
          Based on your reframed thought, the AI suggests a grounded next action or anchor behavior.
        </p>
      </div>
      <div>
        <AiOutputCard title="Suggested Action" icon={CheckSquare}>
          <p className="text-lg whitespace-pre-wrap">{tryResult.action}</p>
        </AiOutputCard>
      </div>
    </div>
  );
}

