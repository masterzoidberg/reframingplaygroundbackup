import type { CatchThoughtOutput } from "@/ai/flows/thought-catching";
import type { EmotionalReflectionOutput } from "@/ai/flows/emotional-reflection";
// No longer directly import CognitiveAnalysisOutput if its structure changes significantly,
// instead, define it based on the new expected structure.
// import type { CognitiveAnalysisOutput as OldCognitiveAnalysisOutput } from "@/ai/flows/cognitive-analysis";
import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";
import type { SuggestActionOutput } from "@/ai/flows/action-suggestion";

export interface ReframingStep {
  id: number;
  name: string;
  icon: React.ElementType;
  description: string;
}

export interface CognitiveDistortionDetail {
  name: string;
  explanation: string;
}

export interface CognitiveAnalysisOutput {
  summary: string;
  distortions: CognitiveDistortionDetail[];
}

export interface ReframingState {
  currentStep: number;
  userInputThought: string;
  userValues: string; 
  catchResult: CatchThoughtOutput | null;
  reflectResult: EmotionalReflectionOutput | null;
  analyzeResult: CognitiveAnalysisOutput | null; // Updated type
  flipResult: ReframeThoughtOutput | null;
  tryResult: SuggestActionOutput | null;
  isLoading: boolean;
  error: string | null;
}

export type AiStepFunction<Input, Output> = (input: Input) => Promise<Output>;
