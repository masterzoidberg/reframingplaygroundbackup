import type { CatchThoughtOutput } from "@/ai/flows/thought-catching";
import type { EmotionalReflectionOutput } from "@/ai/flows/emotional-reflection";
import type { CognitiveAnalysisOutput } from "@/ai/flows/cognitive-analysis";
import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";
import type { SuggestActionOutput } from "@/ai/flows/action-suggestion";

export interface ReframingStep {
  id: number;
  name: string;
  icon: React.ElementType;
  description: string;
}

export interface ReframingState {
  currentStep: number;
  userInputThought: string;
  userValues: string; // Added for the "Flip" step
  catchResult: CatchThoughtOutput | null;
  reflectResult: EmotionalReflectionOutput | null;
  analyzeResult: CognitiveAnalysisOutput | null;
  flipResult: ReframeThoughtOutput | null;
  tryResult: SuggestActionOutput | null;
  isLoading: boolean;
  error: string | null;
}

export type AiStepFunction<Input, Output> = (input: Input) => Promise<Output>;
