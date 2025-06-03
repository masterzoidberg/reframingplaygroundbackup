
import type { CatchThoughtOutput } from "@/ai/flows/thought-catching";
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
