
import type { CatchThoughtOutput } from "@/ai/flows/thought-catching";
import type { EmotionalReflectionOutput } from "@/ai/flows/emotional-reflection";
// No longer directly import CognitiveAnalysisOutput if its structure changes significantly,
// instead, define it based on the new expected structure.
// import type { CognitiveAnalysisOutput as OldCognitiveAnalysisOutput } from "@/ai/flows/cognitive-analysis";
import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";
// Updated import for SuggestActionOutput
import type { SuggestActionOutput as ActionSuggestionFlowOutput } from "@/ai/flows/action-suggestion";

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

// Updated SuggestActionOutput to match the flow's new structure
export interface SuggestActionOutput {
  actions: string[];
}

export interface ReframingState {
  currentStep: number;
  userInputThought: string;
  userValues: string; 
  catchResult: CatchThoughtOutput | null;
  reflectResult: EmotionalReflectionOutput | null;
  analyzeResult: CognitiveAnalysisOutput | null; 
  flipResult: ReframeThoughtOutput | null;
  tryResult: SuggestActionOutput | null; // Updated type
  isLoading: boolean;
  error: string | null;
}

export type AiStepFunction<Input, Output> = (input: Input) => Promise<Output>;
