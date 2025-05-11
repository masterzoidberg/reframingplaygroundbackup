"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { PenSquare, Send } from "lucide-react";
import type { CatchThoughtOutput } from "@/ai/flows/thought-catching";
import AiOutputCard from "@/components/AiOutputCard";
import LoadingSpinner from "@/components/LoadingSpinner";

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
    <div className="w-full"> {/* Removed Card to be consistent with page structure */}
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <PenSquare className="w-7 h-7" />
          Step 1: Catch Your Thought
        </h2>
        <p className="text-muted-foreground">
          Write down the thought or self-judgment that's on your mind. Try to be specific.
        </p>
      </div>
      <div className="space-y-6">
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
            {isLoading ? <LoadingSpinner text="Catching..." /> : "Catch Thought"}
            {!isLoading && <Send className="ml-2 h-4 w-4" />}
          </Button>
        )}
        {isLoading && !catchResult && <LoadingSpinner text="AI is processing your thought..." />}
        {catchResult && (
          <AiOutputCard title="Caught Thought Summary" icon={PenSquare} className="mt-6">
            <p className="text-lg whitespace-pre-wrap">{catchResult.summary}</p>
          </AiOutputCard>
        )}
      </div>
    </div>
  );
}

