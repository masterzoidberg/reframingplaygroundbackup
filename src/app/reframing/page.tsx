"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { catchThought } from "@/ai/flows/thought-catching";
import { emotionalReflection } from "@/ai/flows/emotional-reflection";
import { analyzeCognitiveDistortions } from "@/ai/flows/cognitive-analysis";
import { reframeThought } from "@/ai/flows/thought-reframing";
import { suggestAction } from "@/ai/flows/action-suggestion";
import type { ReframingState, ReframingStep } from "@/types";
import StepCatch from "@/components/steps/StepCatch";
import StepReflect from "@/components/steps/StepReflect";
import StepAnalyze from "@/components/steps/StepAnalyze";
import StepFlip from "@/components/steps/StepFlip";
import StepTry from "@/components/steps/StepTry";
import StepIndicator from "@/components/StepIndicator";
import LoadingSpinner from "@/components/LoadingSpinner";
import { PenSquare, Lightbulb, SearchCheck, RotateCw, CheckSquare, AlertTriangle, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const initialReframingState: ReframingState = {
  currentStep: 1,
  userInputThought: "",
  userValues: "growth, connection, authenticity, courage, self-compassion", // Default values
  catchResult: null,
  reflectResult: null,
  analyzeResult: null,
  flipResult: null,
  tryResult: null,
  isLoading: false,
  error: null,
};

const STEPS_CONFIG: ReframingStep[] = [
  { id: 1, name: "Catch", icon: PenSquare, description: "Capture your initial thought." },
  { id: 2, name: "Reflect", icon: Lightbulb, description: "Understand emotions and rules." },
  { id: 3, name: "Analyze", icon: SearchCheck, description: "Identify cognitive patterns." },
  { id: 4, name: "Flip", icon: RotateCw, description: "Reframe your thought." },
  { id: 5, name: "Try", icon: CheckSquare, description: "Plan a new action." },
];

export default function ReframingPage() {
  const [state, setState] = useState<ReframingState>(initialReframingState);
  const { toast } = useToast();

  useEffect(() => {
    // Scroll to top when step changes
    window.scrollTo(0, 0);
  }, [state.currentStep]);

  const handleError = (errorMessage: string, stepName: string) => {
    setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
    toast({
      variant: "destructive",
      title: `Error in ${stepName} Step`,
      description: errorMessage,
    });
  };

  const handleThoughtSubmit = async (thought: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null, userInputThought: thought }));
    try {
      const result = await catchThought({ text: thought });
      setState((prev) => ({ ...prev, catchResult: result, isLoading: false, currentStep: 2 }));
    } catch (err) {
      handleError(err instanceof Error ? err.message : "Failed to catch thought.", "Catch");
    }
  };

  const processNextStep = async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    const { currentStep, userInputThought, catchResult, reflectResult, analyzeResult, flipResult, userValues } = state;

    try {
      if (currentStep === 2 && catchResult) { // Moving to Reflect
        const result = await emotionalReflection({ thought: userInputThought });
        setState((prev) => ({ ...prev, reflectResult: result, isLoading: false, currentStep: 3 }));
      } else if (currentStep === 3 && reflectResult) { // Moving to Analyze
        const result = await analyzeCognitiveDistortions({ thought: userInputThought });
        setState((prev) => ({ ...prev, analyzeResult: result, isLoading: false, currentStep: 4 }));
      } else if (currentStep === 4 && analyzeResult && catchResult && reflectResult) { // Moving to Flip
        const result = await reframeThought({
          originalThought: userInputThought,
          userValues: userValues || "growth, connection, authenticity", // Use entered values or default
          catchSummary: catchResult.summary,
          reflectSummary: reflectResult.summary,
          analyzeSummary: analyzeResult.analysis,
        });
        setState((prev) => ({ ...prev, flipResult: result, isLoading: false, currentStep: 5 }));
      } else if (currentStep === 5 && flipResult) { // Moving to Try
        const result = await suggestAction({ reframedThought: flipResult.reframedThought });
        setState((prev) => ({ ...prev, tryResult: result, isLoading: false }));
      }
    } catch (err) {
      handleError(err instanceof Error ? err.message : "An AI processing error occurred.", STEPS_CONFIG[currentStep-1].name);
    }
  };
  
  const handleUserValuesChange = (values: string) => {
    setState(prev => ({ ...prev, userValues: values }));
  };

  const handlePreviousStep = () => {
    if (state.currentStep > 1) {
      setState(prev => ({...prev, currentStep: prev.currentStep - 1, error: null}));
    }
  };
  
  const handleNextStepButton = () => {
    if (state.currentStep < STEPS_CONFIG.length) {
       // If current step is 1 (Catch), thought submission handles moving to step 2.
       // For step 4 (Flip), the button triggers AI processing for Flip.
       // For other steps, AI processing is triggered to get results for the *current* step's display, then advances.
       // This logic seems fine if `processNextStep` is called when results for CURRENT step are needed to proceed.
       // For steps 2, 3, 4, 5, the AI call is to generate data for *that* step.
       // So, if we are on step 1 and press next, it should be `handleThoughtSubmit`.
       // If on step 2, press next, it should process reflect, then go to analyze.
       // The current `processNextStep` is designed to fetch data for the *next* displayable step.
       // Let's adjust: the "Next Step" button should trigger processing for the *current visible step* if its data is missing, then advance.
       // Or, more simply, it processes to get data for the *next step component* to render.
       // The current `processNextStep` correctly implements this: if on step 2, it calls `emotionalReflection` (for step 2's content) then sets step to 3.
       
       // Call processNextStep if we are not on the Catch step (where submit button handles it)
       // and not on the Flip step if flipResult is not yet available (button inside StepFlip will trigger it)
       if (state.currentStep === 1) {
         // This case should ideally not happen if StepCatch's button is the primary CTA
         // But as a fallback:
         if (state.userInputThought) handleThoughtSubmit(state.userInputThought);
         else toast({title: "Input Needed", description: "Please enter your thought first."});
         return;
       }
       // For Flip step, if flipResult is not there, it means the AI for Flip hasn't run.
       // The "Next Step" button here is effectively "Generate Reframed Thought & Proceed"
       if (state.currentStep === 4 && !state.flipResult) {
         processNextStep(); // This will call reframeThought
         return;
       }
       // For other steps (2, 3, 5), if we are advancing from them, results should already be there.
       // The next step button for steps 2,3,4 (after results) should simply increment step or call processNextStep if results for the *next* step are needed.
       
       // Let's simplify: The "Next Step" button means "process current data and move to display the next phase".
       // This matches how processNextStep is structured.
       processNextStep();
    }
  };

  const startOver = () => {
    setState(initialReframingState);
    toast({
      title: "Session Reset",
      description: "You can start a new reframing process.",
    });
  };

  const renderStepContent = () => {
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult, flipResult, tryResult, userValues } = state;
    switch (currentStep) {
      case 1:
        return <StepCatch onThoughtSubmit={handleThoughtSubmit} isLoading={isLoading} catchResult={catchResult} />;
      case 2:
        if (isLoading && !reflectResult) return <LoadingSpinner text="Reflecting on emotions..." />;
        if (reflectResult) return <StepReflect reflectResult={reflectResult} />;
        return null; // Should ideally show loading or an error if no data
      case 3:
        if (isLoading && !analyzeResult) return <LoadingSpinner text="Analyzing patterns..." />;
        if (analyzeResult) return <StepAnalyze analyzeResult={analyzeResult} />;
        return null;
      case 4:
        // isLoading here refers to the loading of the flipResult itself
        return <StepFlip 
                  flipResult={flipResult!} 
                  userValues={userValues} 
                  onUserValuesChange={handleUserValuesChange}
                  isProcessingNextStep={isLoading && !flipResult} 
               />;
      case 5:
        if (isLoading && !tryResult && flipResult) return <LoadingSpinner text="Suggesting actions..." />; // Loading for "Try" step AI call
        if (tryResult) return <StepTry tryResult={tryResult} />;
        // If flipResult exists but tryResult doesn't, and not loading, it means we are on step 5 waiting for 'Next' to trigger 'Try' AI.
        // This case is handled by the main Next Step button.
        return null;
      default:
        return <p>Unknown step.</p>;
    }
  };
  
  // This effect triggers AI calls when moving to a step that needs fresh AI data
  useEffect(() => {
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult, flipResult, tryResult } = state;
    if (isLoading) return; // Don't run if already loading

    if (currentStep === 2 && catchResult && !reflectResult) {
      processNextStep();
    } else if (currentStep === 3 && reflectResult && !analyzeResult) {
      processNextStep();
    }
    // For step 4 (Flip), the AI call is triggered by the "Next Step" button if flipResult is null.
    // Or if StepFlip component has its own "Generate Reframed Thought" button.
    // The current structure has "Next Step" as main progression.
    // For step 5 (Try), same logic: "Next Step" button triggers it if tryResult is null.

  }, [state.currentStep, state.isLoading]);


  const isNextDisabled = state.isLoading ||
    (state.currentStep === 1 && !state.userInputThought) ||
    (state.currentStep === 1 && !state.catchResult) || // Must have caught thought to proceed from step 1 via general next button
    (state.currentStep === 2 && !state.reflectResult) ||
    (state.currentStep === 3 && !state.analyzeResult) ||
    (state.currentStep === 4 && !state.flipResult) || // If on step 4, need flipResult to go to step 5. The button's action will generate it.
    state.currentStep === STEPS_CONFIG.length && !state.tryResult; // On last step, if tryResult is there, no more "Next"

  const showNextButton = !(state.currentStep === 1 && !state.catchResult) && // Don't show if on Catch step and AI hasn't run
                         !(state.currentStep === STEPS_CONFIG.length && state.tryResult); // Don't show if on last step and AI has run

  return (
    <div className="space-y-8 w-full max-w-3xl mx-auto">
      <StepIndicator steps={STEPS_CONFIG} currentStep={state.currentStep} />

      {state.error && (
        <Alert variant="destructive" className="shadow-md">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="min-h-[300px]">
        {renderStepContent()}
      </div>
      
      {(state.isLoading && 
        ((state.currentStep === 2 && !state.reflectResult) ||
         (state.currentStep === 3 && !state.analyzeResult) ||
         (state.currentStep === 4 && !state.flipResult) || // Loading for Flip
         (state.currentStep === 5 && !state.tryResult && state.flipResult) // Loading for Try
        )) && (
        <div className="flex justify-center py-4">
          <LoadingSpinner text={`AI is working on Step ${state.currentStep}: ${STEPS_CONFIG[state.currentStep-1].name}...`} />
        </div>
      )}


      <div className="flex justify-between items-center pt-4 border-t mt-8">
        <Button variant="outline" onClick={handlePreviousStep} disabled={state.currentStep === 1 || state.isLoading}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        
        {showNextButton && (
          <Button onClick={handleNextStepButton} disabled={isNextDisabled}>
            {state.isLoading ? "Processing..." : 
             (state.currentStep === 4 && !state.flipResult) ? "Generate Reframed Thought" :
             (state.currentStep === 5 && !state.tryResult && state.flipResult) ? "Suggest Action" :
             "Next Step"}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      
      {(state.currentStep === STEPS_CONFIG.length && state.tryResult) && (
         <div className="text-center mt-8">
            <p className="text-lg font-semibold text-primary mb-2">You've completed the reframing process!</p>
            <Button variant="secondary" onClick={startOver}>
              <RotateCcw className="mr-2 h-4 w-4" /> Start Over
            </Button>
          </div>
      )}
    </div>
  );
}
