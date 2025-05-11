"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PenSquare, Send } from "lucide-react";
import type { CatchThoughtOutput } from "@/ai/flows/thought-catching";
import AiOutputCard from "@/components/AiOutputCard";

interface StepCatchProps {
  onThoughtSubmit: (thought: string) => void;
  isLoading: boolean;
  catchResult: CatchThoughtOutput | null;
}

export default function StepCatch({ onThoughtSubmit, isLoading, catchResult }: StepCatchProps) {
  const [thought, setThought] = useState("");

  const handleSubmit = () => {
    if (thought.trim()) {
      onThoughtSubmit(thought.trim());
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl text-primary">
          <PenSquare className="w-7 h-7" />
          Step 1: Catch Your Thought
        </CardTitle>
        <CardDescription>
          Write down the thought or self-judgment that's on your mind. Try to be specific.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Textarea
          placeholder="e.g., I'm not good enough for this job."
          value={thought}
          onChange={(e) => setThought(e.target.value)}
          rows={4}
          className="text-base"
          aria-label="Enter your thought"
          disabled={isLoading || !!catchResult}
        />
        {!catchResult && (
          <Button onClick={handleSubmit} disabled={isLoading || !thought.trim()} className="w-full md:w-auto">
            {isLoading ? "Catching..." : "Catch Thought"}
            <Send className="ml-2 h-4 w-4" />
          </Button>
        )}
        {isLoading && !catchResult && <p className="text-sm text-muted-foreground text-center">AI is processing your thought...</p>}
        {catchResult && (
          <AiOutputCard title="Caught Thought Summary" icon={PenSquare}>
            <p className="text-lg whitespace-pre-wrap">{catchResult.summary}</p>
          </AiOutputCard>
        )}
      </CardContent>
    </Card>
  );
}
