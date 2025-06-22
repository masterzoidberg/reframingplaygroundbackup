
import type { CatchThoughtOutput } from "@/ai/flows/thought-catching";
import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";

// Re-export types from their authoritative source files
export type { SuggestActionOutput } from "@/ai/flows/action-suggestion";
export type { CognitiveAnalysisOutput, CognitiveDistortionDetail } from "@/ai/flows/cognitive-analysis";

// Import the types for use within this file
import type { SuggestActionOutput } from "@/ai/flows/action-suggestion";
import type { CognitiveAnalysisOutput } from "@/ai/flows/cognitive-analysis";


export interface ReframingStep {
  id: number;
  name: string;
  icon: React.ElementType;
  description: string;
}

export interface EditableBelief {
  id: string;
  text: string;
  rating?: number; // Added for star rating
}

export interface EmotionalReflectionOutput {
  emotions: string[];
  underlyingRules: EditableBelief[]; // Updated from string[]
  summary: string;
}

export interface UserAddedAction {
  id: string;
  text: string;
}

export interface SelectedAction {
  text: string;
  isCustom: boolean;
}


export interface ReframingState {
  currentStep: number;
  userInputThought: string;
  userValues: string; 
  catchResult: CatchThoughtOutput | null;
  reflectResult: EmotionalReflectionOutput | null; // Type now uses EditableBelief
  analyzeResult: CognitiveAnalysisOutput | null; 
  flipResult: ReframeThoughtOutput | null;
  tryResult: SuggestActionOutput | null; // Updated type
  trySelectedActions: SelectedAction[]; // For Step 5 selected/custom actions
  isLoading: boolean;
  error: string | null;
}

export type AiStepFunction<Input, Output> = (input: Input) => Promise<Output>;
