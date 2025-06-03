
"use client";

import type { SuggestActionOutput } from "@/types"; // Updated to use the local type
import AiOutputCard from "@/components/AiOutputCard";
import { CheckSquare, ListChecks } from "lucide-react";

interface StepTryProps {
  tryResult: SuggestActionOutput;
}

export default function StepTry({ tryResult }: StepTryProps) {
  return (
    <div className="w-full"> 
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <CheckSquare className="w-7 h-7" />
          Step 5: Try New Actions
        </h2>
        <p className="text-muted-foreground">
          Based on your reframed thought, the AI suggests these grounded next actions or anchor behaviors.
        </p>
      </div>
      <div>
        <AiOutputCard title="Suggested Actions" icon={ListChecks}>
          {tryResult.actions && tryResult.actions.length > 0 ? (
            <ul className="space-y-3 list-disc pl-5">
              {tryResult.actions.map((action, index) => (
                <li key={index} className="text-base whitespace-pre-wrap">
                  {action}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-base text-muted-foreground">No specific actions suggested, or AI is still processing.</p>
          )}
        </AiOutputCard>
      </div>
    </div>
  );
}
