
"use client";

import type { CognitiveAnalysisOutput } from "@/ai/flows/cognitive-analysis";
import AiOutputCard from "@/components/AiOutputCard";
import { SearchCheck } from "lucide-react";

interface StepAnalyzeProps {
  analyzeResult: CognitiveAnalysisOutput;
}

export default function StepAnalyze({ analyzeResult }: StepAnalyzeProps) {
  return (
    <div className="w-full">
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
          {analyzeResult.summary && (
            <p className="text-sm mb-4 whitespace-pre-wrap">{analyzeResult.summary}</p>
          )}
          {analyzeResult.distortions && analyzeResult.distortions.length > 0 ? (
            <ul className="space-y-3">
              {analyzeResult.distortions.map((distortion, index) => (
                <li key={index} className="text-sm">
                  <strong className="font-semibold text-foreground/90">{distortion.name}:</strong>
                  <p className="ml-1 inline whitespace-pre-wrap">{distortion.explanation}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No specific cognitive distortions were identified in this thought, or the AI is still processing.
            </p>
          )}
        </AiOutputCard>
      </div>
    </div>
  );
}
