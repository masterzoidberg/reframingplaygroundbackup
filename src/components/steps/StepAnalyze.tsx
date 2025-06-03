
"use client";

import type { CognitiveAnalysisOutput } from "@/ai/flows/cognitive-analysis";
import AiOutputCard from "@/components/AiOutputCard";
import { SearchCheck } from "lucide-react";

interface StepAnalyzeProps {
  analyzeResult: CognitiveAnalysisOutput;
}

export default function StepAnalyze({ analyzeResult }: StepAnalyzeProps) {
  return (
    <div className="w-full"> {/* Removed Card to be consistent with page structure */}
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <SearchCheck className="w-7 h-7" />
          Step 3: Analyze Cognitive Patterns
        </h2>
        <p className="text-muted-foreground">
          The AI has analyzed your thought for cognitive distortions, logical fallacies, and biases.
        </p>
      </div>
      <div>
        <AiOutputCard title="Cognitive Analysis" icon={SearchCheck}>
          <p className="text-sm whitespace-pre-wrap">This should be formatted but not in markdown</p>
        </AiOutputCard>
      </div>
    </div>
  );
}
