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

  // This function is responsible for making AI calls for the current step.
  // For steps 2 & 3, it's called by useEffect. For steps 4 & 5, by handleNextStepButton (as an action).
  const processAiForCurrentStep = async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    const { currentStep, userInputThought, catchResult, reflectResult, analyzeResult, flipResult, userValues } = state;

    try {
      if (currentStep === 2 && catchResult && !reflectResult) {
        const result = await emotionalReflection({ thought: userInputThought });
        setState((prev) => ({ ...prev, reflectResult: result, isLoading: false }));
      } else if (currentStep === 3 && reflectResult && !analyzeResult) {
        const result = await analyzeCognitiveDistortions({ thought: userInputThought });
        setState((prev) => ({ ...prev, analyzeResult: result, isLoading: false }));
      } else if (currentStep === 4 && analyzeResult && catchResult && reflectResult && !flipResult) {
        const result = await reframeThought({
          originalThought: userInputThought,
          userValues: userValues || "growth, connection, authenticity",
          catchSummary: catchResult.summary,
          reflectSummary: reflectResult.summary,
          analyzeSummary: analyzeResult.analysis,
        });
        setState((prev) => ({ ...prev, flipResult: result, isLoading: false })); // Stay on step 4
      } else if (currentStep === 5 && flipResult && !tryResult) {
        const result = await suggestAction({ reframedThought: flipResult.reframedThought });
        setState((prev) => ({ ...prev, tryResult: result, isLoading: false })); // Stay on step 5
      } else {
         setState((prev) => ({ ...prev, isLoading: false })); // Should not happen, but stop loading
      }
    } catch (err) {
      handleError(err instanceof Error ? err.message : "An AI processing error occurred.", STEPS_CONFIG[currentStep - 1].name);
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
    if (state.isLoading) return;

    // Step 1 (Catch) has its own submit button. This is a fallback if main button is somehow used.
    if (state.currentStep === 1) {
      if (state.userInputThought && !state.catchResult) {
        handleThoughtSubmit(state.userInputThought);
      } else if (state.catchResult && state.currentStep < STEPS_CONFIG.length) {
        // If catchResult is present, advance.
        setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
      }
      return;
    }

    // Action: Generate Reframed Thought (Step 4)
    if (state.currentStep === 4 && !state.flipResult) {
      processAiForCurrentStep(); // Calls reframeThought, sets flipResult. Stays on step 4.
      return;
    }

    // Action: Suggest Action (Step 5)
    if (state.currentStep === 5 && !state.tryResult && state.flipResult) {
      processAiForCurrentStep(); // Calls suggestAction, sets tryResult. Stays on step 5.
      return;
    }

    // Default "Next Step" button behavior: Advance to the next step number
    // This applies if current step's data/action is complete.
    if (state.currentStep < STEPS_CONFIG.length) {
      // Prerequisite checks for advancing (should be covered by isNextDisabled generally)
      if (state.currentStep === 2 && !state.reflectResult) {toast({title: "Data Missing", description: "Reflection data not loaded."}); return; }
      if (state.currentStep === 3 && !state.analyzeResult) {toast({title: "Data Missing", description: "Analysis data not loaded."}); return; }
      if (state.currentStep === 4 && !state.flipResult) {toast({title: "Action Needed", description: "Please generate reframed thought first."}); return; }
      
      setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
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
    // Determine if loading is for the current step's primary AI data generation
    const isLoadingForCurrentStepData = isLoading && (
      (currentStep === 2 && !reflectResult) ||
      (currentStep === 3 && !analyzeResult) ||
      (currentStep === 4 && !flipResult) ||
      (currentStep === 5 && !tryResult && flipResult)
    );

    if (isLoadingForCurrentStepData) {
        let loadingText = `AI is working on Step ${currentStep}: ${STEPS_CONFIG[currentStep-1].name}...`;
        if (currentStep === 2) loadingText = "Reflecting on emotions...";
        if (currentStep === 3) loadingText = "Analyzing patterns...";
        if (currentStep === 4) loadingText = "Generating reframed thought...";
        if (currentStep === 5) loadingText = "Suggesting action...";
        return <LoadingSpinner text={loadingText} />;
    }

    switch (currentStep) {
      case 1:
        return <StepCatch onThoughtSubmit={handleThoughtSubmit} isLoading={isLoading && !catchResult} catchResult={catchResult} />;
      case 2:
        if (reflectResult) return <StepReflect reflectResult={reflectResult} />;
        // useEffect should trigger AI call if reflectResult is null
        return <LoadingSpinner text="Preparing reflection step..." />; // Fallback if useEffect hasn't kicked in
      case 3:
        if (analyzeResult) return <StepAnalyze analyzeResult={analyzeResult} />;
        return <LoadingSpinner text="Preparing analysis step..." />;
      case 4:
        return <StepFlip 
                  flipResult={flipResult} // Pass null if not generated yet
                  userValues={userValues} 
                  onUserValuesChange={handleUserValuesChange}
                  isProcessingNextStep={isLoading && !flipResult} // True if AI for Flip is running
               />;
      case 5:
        if (tryResult) return <StepTry tryResult={tryResult} />;
        // If flipResult exists, user can proceed to generate tryResult via button
        if (flipResult) return <div className="text-center p-4 text-muted-foreground">Click "Suggest Action" to get a new behavior.</div>;
        return <LoadingSpinner text="Preparing try step..." />;
      default:
        return <p>Unknown step.</p>;
    }
  };
  
  useEffect(() => {
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult } = state;
    if (isLoading) return; 

    if (currentStep === 2 && catchResult && !reflectResult) {
      processAiForCurrentStep();
    } else if (currentStep === 3 && reflectResult && !analyzeResult) {
      processAiForCurrentStep();
    }
  }, [state.currentStep, state.isLoading, state.catchResult, state.reflectResult, state.analyzeResult]);


  const isActionButton = (state.currentStep === 4 && !state.flipResult) || (state.currentStep === 5 && !state.tryResult && state.flipResult);

  const isNextDisabled = state.isLoading || (
    !isActionButton && ( // Navigation disabling rules only if it's a "Next Step" button
      (state.currentStep === 1 && !state.catchResult) || // Cannot navigate from step 1 if catchResult is missing
      (state.currentStep === 2 && !state.reflectResult) || // Cannot navigate from step 2 if reflectResult is missing
      (state.currentStep === 3 && !state.analyzeResult) || // Cannot navigate from step 3 if analyzeResult is missing
      (state.currentStep === 4 && !state.flipResult) || // Cannot navigate from step 4 if flipResult is missing
      (state.currentStep === STEPS_CONFIG.length && state.tryResult) // Final step, action done, next is irrelevant
    )
  );

  const showNextButton = !(state.currentStep === 1 && !state.catchResult) && 
                         !(state.currentStep === STEPS_CONFIG.length && state.tryResult);

  let buttonText = "Next Step";
  if (state.isLoading) {
    buttonText = "Processing...";
  } else if (state.currentStep === 4 && !state.flipResult) {
    buttonText = "Generate Reframed Thought";
  } else if (state.currentStep === 5 && !state.tryResult && state.flipResult) {
    buttonText = "Suggest Action";
  }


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

      <div className="min-h-[300px] bg-card p-6 rounded-lg shadow-md">
        {renderStepContent()}
      </div>
      
      <div className="flex justify-between items-center pt-4 border-t mt-8">
        <Button variant="outline" onClick={handlePreviousStep} disabled={state.currentStep === 1 || state.isLoading}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        
        {showNextButton && (
          <Button onClick={handleNextStepButton} disabled={isNextDisabled}>
            {buttonText}
            {(buttonText === "Next Step" || buttonText === "Generate Reframed Thought" || buttonText === "Suggest Action") && !state.isLoading && (
              <ChevronRight className="ml-2 h-4 w-4" />
            )}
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

