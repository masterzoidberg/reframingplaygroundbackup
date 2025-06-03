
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
import EditableThoughtPreview from "@/components/EditableThoughtPreview";
import ReframingSummary from "@/components/ReframingSummary";
import { PenSquare, Lightbulb, SearchCheck, RotateCw, CheckSquare, AlertTriangle, ChevronLeft, ChevronRight, RotateCcw, Eye, Download, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const initialReframingState: ReframingState = {
  currentStep: 1,
  userInputThought: "",
  userValues: "", 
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
  const [viewingSummary, setViewingSummary] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.currentStep, viewingSummary]);

  const handleError = (errorMessage: string, stepName: string) => {
    setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
    toast({
      variant: "destructive",
      title: `Error in ${stepName} Step`,
      description: errorMessage,
    });
  };

  const handleThoughtSubmit = async (thought: string) => {
    setState((prev) => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      userInputThought: thought,
      // Clear subsequent step data when a new thought is submitted
      reflectResult: null,
      analyzeResult: null,
      flipResult: null,
      tryResult: null,
      viewingSummary: false, // Exit summary view if a new thought is submitted
    }));
    try {
      const result = await catchThought({ text: thought });
      setState((prev) => ({ ...prev, catchResult: result, isLoading: false, currentStep: 2 }));
    } catch (err) {
      handleError(err instanceof Error ? err.message : "Failed to catch thought.", "Catch");
    }
  };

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
        if (!userValues.trim() && analyzeResult) { // Check if userValues is empty
            toast({
                title: "Consider Values",
                description: "No specific values selected. The AI will use general positive principles for reframing. You can add values for a more personalized result.",
                duration: 5000, 
            });
        }
        const result = await reframeThought({
          originalThought: userInputThought,
          userValues: userValues,
          catchSummary: catchResult.summary,
          reflectSummary: reflectResult.summary, 
          analyzeSummary: analyzeResult.summary,
        });
        setState((prev) => ({ ...prev, flipResult: result, isLoading: false })); 
      } else if (currentStep === 5 && flipResult && !state.tryResult) { 
        const result = await suggestAction({ reframedThought: flipResult.reframedThought });
        setState((prev) => ({ ...prev, tryResult: result, isLoading: false })); 
      } else {
         setState((prev) => ({ ...prev, isLoading: false })); 
      }
    } catch (err) {
      handleError(err instanceof Error ? err.message : "An AI processing error occurred.", STEPS_CONFIG[currentStep - 1].name);
    }
  };
  
  const handleUserValuesChange = (values: string) => {
    setState(prev => ({ ...prev, userValues: values, flipResult: null, tryResult: null })); 
  };
  
  const handleEditThoughtRequest = () => {
    setState(prev => ({
      ...prev,
      currentStep: 1,
      catchResult: null,
      reflectResult: null,
      analyzeResult: null,
      flipResult: null,
      tryResult: null,
      isLoading: false,
      error: null,
      viewingSummary: false,
    }));
  };

  const handlePreviousStep = () => {
    if (viewingSummary) {
      setViewingSummary(false); // Exit summary view, go back to Try step
      return;
    }
    if (state.currentStep > 1) {
      setState(prev => ({...prev, currentStep: prev.currentStep - 1, error: null}));
    }
  };
  
  const handleNextStepButton = () => {
    if (state.isLoading) return;

    if (state.currentStep === 1) { // User is on Catch step
      // This case is handled by StepCatch's internal submit button calling handleThoughtSubmit
      // We only advance if catchResult is present (meaning submission was successful)
      if (state.catchResult && state.currentStep < STEPS_CONFIG.length) {
        setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
      } else if (!state.userInputThought.trim()) {
        toast({ title: "Input Required", description: "Please enter a thought to catch."});
      } // else: handleThoughtSubmit will be called by StepCatch
      return;
    }

    if (state.currentStep === 4 && !state.flipResult) { // User is on Flip step, needs to generate
      processAiForCurrentStep(); 
      return;
    }

    if (state.currentStep === 5 && !state.tryResult && state.flipResult) { // User is on Try step, needs to suggest
      processAiForCurrentStep(); 
      return;
    }
    
    // General advancement for other steps if data is ready
    if (state.currentStep < STEPS_CONFIG.length) {
      if (state.currentStep === 2 && !state.reflectResult) {toast({title: "Data Missing", description: "Reflection data not loaded. AI might still be processing or an error occurred."}); return; }
      if (state.currentStep === 3 && !state.analyzeResult) {toast({title: "Data Missing", description: "Analysis data not loaded. AI might still be processing or an error occurred."}); return; }
      if (state.currentStep === 4 && !state.flipResult) {toast({title: "Action Needed", description: "Please generate reframed thought first."}); return; }
      
      setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
    }
  };

  const startOver = () => {
    setState(initialReframingState);
    setViewingSummary(false);
    toast({
      title: "Session Reset",
      description: "You can start a new reframing process.",
    });
  };
  
  const generateSummaryHTML = () => {
    // Basic HTML structure. Can be enhanced with CSS.
    // Using a more robust templating or JSX-to-string might be better for complex cases.
    let html = `<html><head><title>Reframing Journey Summary</title>`;
    html += `<style>
      body { font-family: sans-serif; margin: 20px; line-height: 1.6; color: #333; }
      h1, h2, h3 { color: #2c3e50; }
      .section { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; background-color: #f9f9f9; }
      .section h3 { margin-top: 0; border-bottom: 1px solid #eee; padding-bottom: 5px; }
      strong { color: #555; }
      ul { padding-left: 20px; }
      .badge { display: inline-block; padding: 0.25em 0.6em; font-size: 75%; font-weight: 700; line-height: 1; text-align: center; white-space: nowrap; vertical-align: baseline; border-radius: 0.25rem; background-color: #e9ecef; color: #495057; margin-right: 5px; margin-bottom: 5px; }
      .whitespace-pre-wrap { white-space: pre-wrap; }
    </style></head><body>`;
    html += `<h1>Your Reframing Journey</h1>`;

    if (state.userInputThought) html += `<div class="section"><h3>Original Thought</h3><p class="whitespace-pre-wrap"><em>${state.userInputThought}</em></p></div>`;
    
    if (state.catchResult) html += `<div class="section"><h3>Caught Thought Summary</h3><p class="whitespace-pre-wrap">${state.catchResult.summary}</p></div>`;

    if (state.reflectResult) {
      html += `<div class="section"><h3>Emotional Reflection</h3>`;
      if (state.reflectResult.emotions?.length > 0) html += `<p><strong>Identified Emotions:</strong> ${state.reflectResult.emotions.map(e => `<span class="badge">${e}</span>`).join(' ')}</p>`;
      if (state.reflectResult.underlyingRules?.length > 0) {
        html += `<p><strong>Underlying Rules/Beliefs:</strong></p><ul>${state.reflectResult.underlyingRules.map(r => `<li>${r}</li>`).join('')}</ul>`;
      }
      if (state.reflectResult.summary) html += `<p><strong>AI Summary:</strong></p><p class="whitespace-pre-wrap">${state.reflectResult.summary}</p>`;
      html += `</div>`;
    }

    if (state.analyzeResult) {
      html += `<div class="section"><h3>Cognitive Analysis</h3>`;
      if (state.analyzeResult.summary) html += `<p class="whitespace-pre-wrap">${state.analyzeResult.summary}</p>`;
      if (state.analyzeResult.distortions?.length > 0) {
        html += `<p><strong>Identified Distortions:</strong></p><ul>${state.analyzeResult.distortions.map(d => `<li><strong>${d.name}:</strong> ${d.explanation}</li>`).join('')}</ul>`;
      }
      html += `</div>`;
    }
    
    if (state.userValues) html += `<div class="section"><h3>Your Core Values</h3><p>${state.userValues.split(',').map(v => `<span class="badge">${v.trim()}</span>`).join(' ')}</p></div>`;
    else html += `<div class="section"><h3>Your Core Values</h3><p>General positive principles were considered.</p></div>`;


    if (state.flipResult) {
        html += `<div class="section"><h3>Reframed Thought</h3><p class="whitespace-pre-wrap"><strong>${state.flipResult.reframedThought}</strong></p></div>`;
    }
    
    if (state.tryResult) { // Changed from flipResult.nextAction as tryResult is the definitive source for the final action
        html += `<div class="section"><h3>Suggested Action</h3><p class="whitespace-pre-wrap">${state.tryResult.action}</p></div>`;
    }


    html += `</body></html>`;
    return html;
  };

  const handleDownloadSummary = () => {
    const htmlContent = generateSummaryHTML();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'reframing_journey_summary.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
    toast({ title: "Summary Downloaded", description: "Check your downloads folder." });
  };

  const handleOpenSummaryInNewTab = () => {
    const htmlContent = generateSummaryHTML();
    const newWindow = window.open();
    if (newWindow) {
      newWindow.document.write(htmlContent);
      newWindow.document.close();
    } else {
      toast({ variant: "destructive", title: "Popup Blocked?", description: "Could not open summary in a new tab. Please check your popup blocker settings." });
    }
  };


  const renderStepContent = () => {
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult, flipResult, tryResult, userValues, userInputThought } = state;
    
    if (viewingSummary) {
      return <ReframingSummary 
                state={state} 
                onDownload={handleDownloadSummary} 
                onOpenInNewTab={handleOpenSummaryInNewTab} 
             />;
    }
    
    const isLoadingForCurrentStepData = isLoading && (
      (currentStep === 1 && !catchResult) ||
      (currentStep === 2 && !reflectResult) ||
      (currentStep === 3 && !analyzeResult) ||
      (currentStep === 4 && !flipResult) ||
      (currentStep === 5 && !tryResult && flipResult) 
    );

    if (isLoadingForCurrentStepData) {
        let loadingText = `AI is working on Step ${currentStep}: ${STEPS_CONFIG[currentStep-1].name}...`;
        if (currentStep === 1) loadingText = "Catching your thought...";
        if (currentStep === 2) loadingText = "Reflecting on emotions...";
        if (currentStep === 3) loadingText = "Analyzing patterns...";
        if (currentStep === 4) loadingText = "Generating reframed thought...";
        if (currentStep === 5) loadingText = "Suggesting action...";
        return <LoadingSpinner text={loadingText} />;
    }

    switch (currentStep) {
      case 1:
        return <StepCatch onThoughtSubmit={handleThoughtSubmit} isLoading={isLoading && !catchResult} catchResult={catchResult} initialUserInputThought={userInputThought} />;
      case 2:
        if (reflectResult) return <StepReflect reflectResult={reflectResult} />;
        if (isLoading) return <LoadingSpinner text="Reflecting on emotions..." />
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 1. If AI is processing, please wait.</div>;
      case 3:
        if (analyzeResult) return <StepAnalyze analyzeResult={analyzeResult} />;
        if (isLoading) return <LoadingSpinner text="Analyzing patterns..." />
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 2. If AI is processing, please wait.</div>;
      case 4:
        return <StepFlip 
                  flipResult={flipResult} 
                  userValues={userValues} 
                  onUserValuesChange={handleUserValuesChange}
                  isProcessingNextStep={isLoading && !flipResult}
               />;
      case 5:
        if (tryResult) return <StepTry tryResult={tryResult} />;
        if (flipResult && !isLoading) return <div className="text-center p-4 text-muted-foreground">Click "Suggest Action" below to get a new behavior.</div>;
        if (isLoading) return <LoadingSpinner text="Suggesting action..." />
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 4. If AI is processing, please wait.</div>;
      default:
        return <p>Unknown step.</p>;
    }
  };
  
  useEffect(() => {
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult } = state;
    if (isLoading || viewingSummary) return; 

    if (currentStep === 2 && catchResult && !reflectResult) {
      processAiForCurrentStep();
    } else if (currentStep === 3 && reflectResult && !analyzeResult) {
      processAiForCurrentStep();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, state.isLoading, state.catchResult, state.reflectResult, state.analyzeResult, viewingSummary]);


  const isActionButton = (state.currentStep === 4 && !state.flipResult) || (state.currentStep === 5 && !state.tryResult && state.flipResult);
  
  const nextButtonShouldBeHidden = viewingSummary || 
                                  (state.currentStep === 1 && !state.catchResult) || // Hide on step 1 until thought caught
                                  (state.currentStep === STEPS_CONFIG.length && state.tryResult); // Hide on last step if tryResult exists

  const isNextDisabled = state.isLoading || (
    (state.currentStep === 1 && !state.userInputThought.trim() && !state.catchResult) || // Disabled on step 1 if no input and no result
    (!isActionButton && ( // For non-action buttons
      (state.currentStep === 1 && !state.catchResult) || 
      (state.currentStep === 2 && !state.reflectResult) || 
      (state.currentStep === 3 && !state.analyzeResult) || 
      (state.currentStep === 4 && !state.flipResult) ||
      (state.currentStep === STEPS_CONFIG.length) // disabled if it's the last step (covered by hide logic mostly)
    ))
  );


  let buttonText = "Next Step";
  if (state.isLoading && ( 
      (state.currentStep === 1 && !state.catchResult) || // loading for catch
      (state.currentStep === 4 && !state.flipResult) || // loading for flip
      (state.currentStep === 5 && !state.tryResult && state.flipResult) // loading for try
  )) {
    buttonText = "Processing...";
  } else if (state.currentStep === 4 && !state.flipResult) {
    buttonText = "Generate Reframed Thought";
  } else if (state.currentStep === 5 && !state.tryResult && state.flipResult) {
    buttonText = "Suggest Action";
  }


  return (
    <div className="space-y-8 w-full max-w-3xl mx-auto">
      {!viewingSummary && <StepIndicator steps={STEPS_CONFIG} currentStep={state.currentStep} />}
      
      {!viewingSummary && state.userInputThought && state.currentStep > 1 && (
        <EditableThoughtPreview 
          thought={state.userInputThought}
          onEdit={handleEditThoughtRequest}
          currentStep={state.currentStep}
        />
      )}


      {state.error && (
        <Alert variant="destructive" className="shadow-md">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className={`min-h-[300px] ${!viewingSummary ? 'bg-card p-6 rounded-lg shadow-md' : ''}`}>
        {renderStepContent()}
      </div>
      
      <div className="flex justify-between items-center pt-4 border-t mt-8">
        <Button 
            variant="outline" 
            onClick={handlePreviousStep} 
            disabled={(state.currentStep === 1 && !viewingSummary) || state.isLoading}
        >
          <ChevronLeft className="mr-2 h-4 w-4" /> {viewingSummary ? "Back to Final Step" : "Previous"}
        </Button>
        
        {!nextButtonShouldBeHidden && (
          <Button onClick={handleNextStepButton} disabled={isNextDisabled}>
            {buttonText}
            {(buttonText === "Next Step" || buttonText === "Generate Reframed Thought" || buttonText === "Suggest Action") && !(state.isLoading && isActionButton) && (
              <ChevronRight className="ml-2 h-4 w-4" />
            )}
          </Button>
        )}
      </div>
      
      {((state.currentStep === STEPS_CONFIG.length && state.tryResult) || viewingSummary) && (
         <div className="text-center mt-8 space-y-3">
            {!viewingSummary && <p className="text-lg font-semibold text-primary mb-2">You've completed the reframing process!</p>}
            {!viewingSummary && (
              <Button variant="default" onClick={() => setViewingSummary(true)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <Eye className="mr-2 h-4 w-4" /> View Full Journey
              </Button>
            )}
            <Button variant="secondary" onClick={startOver}>
              <RotateCcw className="mr-2 h-4 w-4" /> Start Over
            </Button>
          </div>
      )}
    </div>
  );
}
