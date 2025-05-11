"use client";

import type { CognitiveAnalysisOutput } from "@/ai/flows/cognitive-analysis";
import AiOutputCard from "@/components/AiOutputCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SearchCheck } from "lucide-react";

interface StepAnalyzeProps {
  analyzeResult: CognitiveAnalysisOutput;
}

export default function StepAnalyze({ analyzeResult }: StepAnalyzeProps) {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl text-primary">
          <SearchCheck className="w-7 h-7" />
          Step 3: Analyze Cognitive Patterns
        </CardTitle>
        <CardDescription>
          The AI has analyzed your thought for cognitive distortions, logical fallacies, and biases.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AiOutputCard title="Cognitive Analysis" icon={SearchCheck}>
          <p className="text-sm whitespace-pre-wrap">{analyzeResult.analysis}</p>
        </AiOutputCard>
      </CardContent>
    </Card>
  );
}
