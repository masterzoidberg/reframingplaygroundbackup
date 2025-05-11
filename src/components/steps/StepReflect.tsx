"use client";

import type { EmotionalReflectionOutput } from "@/ai/flows/emotional-reflection";
import AiOutputCard from "@/components/AiOutputCard";
import { Badge } from "@/components/ui/badge";
import { Lightbulb } from "lucide-react";

interface StepReflectProps {
  reflectResult: EmotionalReflectionOutput;
}

export default function StepReflect({ reflectResult }: StepReflectProps) {
  return (
    <div className="w-full"> {/* Removed Card to be consistent with page structure */}
       <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <Lightbulb className="w-7 h-7" />
          Step 2: Reflect on Emotions & Rules
        </h2>
        <p className="text-muted-foreground">
          The AI has analyzed the emotions and underlying rules in your thought.
        </p>
      </div>
      <div className="space-y-6">
        <AiOutputCard title="Emotional Reflection" icon={Lightbulb}>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2 text-foreground/90">Identified Emotions:</h4>
              {reflectResult.emotions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {reflectResult.emotions.map((emotion, index) => (
                    <Badge key={index} variant="secondary" className="text-sm bg-secondary/20 text-secondary-foreground">
                      {emotion}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No specific emotions identified.</p>
              )}
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-foreground/90">Underlying Rules/Beliefs:</h4>
              {reflectResult.underlyingRules.length > 0 ? (
                <ul className="list-disc list-inside space-y-1">
                  {reflectResult.underlyingRules.map((rule, index) => (
                    <li key={index} className="text-sm">{rule}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No specific underlying rules identified.</p>
              )}
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-foreground/90">AI Summary:</h4>
              <p className="text-sm whitespace-pre-wrap">{reflectResult.summary}</p>
            </div>
          </div>
        </AiOutputCard>
      </div>
    </div>
  );
}

