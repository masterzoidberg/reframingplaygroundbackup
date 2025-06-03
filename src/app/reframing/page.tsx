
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
import { PenSquare, Lightbulb, SearchCheck, RotateCw, CheckSquare, AlertTriangle, ChevronLeft, ChevronRight, RotateCcw, Eye } from "lucide-react";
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
  { id: 5, name: "Try", icon: CheckSquare, description: "Plan new actions." },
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
      // Clear all subsequent results if a new thought is submitted or an existing one is edited
      catchResult: null, 
      reflectResult: null,
      analyzeResult: null,
      flipResult: null,
      tryResult: null,
      viewingSummary: false, 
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
        if (!userValues.trim() && analyzeResult) { 
            toast({
                title: "Consider Values",
                description: "No specific values selected. The AI will use general positive principles for reframing. You can add values for a more personalized result.",
                duration: 5000, 
            });
        }
        const reframeInput = {
          originalThought: userInputThought,
          userValues: userValues,
          catchSummary: catchResult.summary,
          reflectSummary: reflectResult.summary, 
          analyzeSummary: analyzeResult.summary, 
        };
        const result_flip = await reframeThought(reframeInput);
        setState((prev) => ({ ...prev, flipResult: result_flip, isLoading: false, currentStep: 5 })); 
        // Auto-trigger action suggestion after flip
        // Note: We need to use result_flip here directly as state update is async
        // This also means isLoading will be true again for the "try" step processing in useEffect or next call
      } else if (currentStep === 5 && flipResult && !state.tryResult) { 
        // This is typically called from useEffect after flipResult is set
        const result_try = await suggestAction({ reframedThought: flipResult.reframedThought });
        setState((prev) => ({ ...prev, tryResult: result_try, isLoading: false })); 
      } else {
         setState((prev) => ({ ...prev, isLoading: false })); 
      }
    } catch (err) {
      handleError(err instanceof Error ? err.message : "An AI processing error occurred.", STEPS_CONFIG[currentStep - 1].name);
    }
  };
  
  const handleUserValuesChange = (values: string) => {
    setState(prev => {
      const hasValuesChanged = prev.userValues !== values;
      return {
        ...prev,
        userValues: values,
        // If user values change and we already had a flip/try result, clear them
        // so the user must re-generate the reframed thought.
        flipResult: hasValuesChanged && prev.flipResult ? null : prev.flipResult,
        tryResult: hasValuesChanged && prev.tryResult ? null : prev.tryResult,
      };
    });
  };
  
  const handleEditThoughtRequest = () => {
    setState(prev => ({
      ...prev,
      currentStep: 1,
      // Clear all AI-generated results as the core input is changing
      catchResult: null,
      reflectResult: null,
      analyzeResult: null,
      flipResult: null,
      tryResult: null,
      isLoading: false,
      error: null,
      viewingSummary: false, // Exit summary view if active
    }));
  };

  const handlePreviousStep = () => {
    if (viewingSummary) {
      setViewingSummary(false); 
      return;
    }
    if (state.currentStep > 1) {
      setState(prev => ({...prev, currentStep: prev.currentStep - 1, error: null}));
    }
  };
  
 const handleNextStepButton = () => {
    if (state.isLoading) return;

    if (state.currentStep === 1) {
      if (state.catchResult) { 
        setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
      } else if (!state.userInputThought.trim()) { 
        toast({ title: "Input Required", description: "Please enter a thought to catch." });
      }
      return;
    }

    if (state.currentStep === 4 && !state.flipResult) {
      processAiForCurrentStep(); // This triggers flip AI processing
      return;
    }
    
    // Advancing from step 4 to 5 if flipResult and tryResult already exist (navigating after going back)
    if (state.currentStep === 4 && state.flipResult && state.tryResult) {
      setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
      return;
    }


    if (state.currentStep < STEPS_CONFIG.length) {
      if (state.currentStep === 2 && !state.reflectResult) { toast({title: "Data Missing", description: "Reflection data not loaded. Please wait or go back."}); return; }
      if (state.currentStep === 3 && !state.analyzeResult) { toast({title: "Data Missing", description: "Analysis data not loaded. Please wait or go back."}); return; }
      // For step 4, if flipResult exists but tryResult doesn't, it means AI for try is pending or user navigated back.
      // The useEffect should handle auto-processing for try.
      // If both exist, the condition above (currentStep === 4 && state.flipResult && state.tryResult) handles advancing.
      // If only flipResult exists and user clicks "Next", it implies they want to go to Step 5 (Try), which should auto-load if tryResult is null.
      if (state.currentStep === 4 && state.flipResult && !state.tryResult) {
         // This state means flip is done, try is pending or missing, advance to let useEffect handle it.
         setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
         return;
      }
      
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
    let html = `<html><head><title>Reframing Journey Summary</title>`;
    html += `<style>
      body { font-family: sans-serif; margin: 20px; line-height: 1.6; color: #333; background-color: #f0f9ff; }
      h1 { color: #1e40af; text-align: center; }
      h2 { color: #1d4ed8; }
      h3 { color: #2563eb; border-bottom: 1px solid #93c5fd; padding-bottom: 5px; }
      .section { margin-bottom: 25px; padding: 20px; border: 1px solid #93c5fd; border-radius: 8px; background-color: #ffffff; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
      strong { color: #1e3a8a; }
      ul { padding-left: 20px; list-style-type: disc; }
      li { margin-bottom: 5px; }
      .badge { display: inline-block; padding: 0.3em 0.7em; font-size: 85%; font-weight: 600; line-height: 1; text-align: center; white-space: nowrap; vertical-align: baseline; border-radius: 0.375rem; margin-right: 5px; margin-bottom: 5px; }
      .badge-primary { background-color: #3b82f6; color: white; }
      .badge-secondary { background-color: #60a5fa; color: white; }
      .badge-values { background-color: #16a34a; color: white; }
      .thought-original { font-style: italic; background-color: #e0f2fe; padding: 10px; border-left: 3px solid #3b82f6; border-radius: 4px;}
      .thought-reframed { font-weight: bold; font-size: 1.1em; background-color: #dcfce7; padding: 10px; border-left: 3px solid #22c55e; border-radius: 4px;}
      .actions-list { background-color: #eff6ff; padding: 15px; border-radius: 4px; } /* From bg-secondary/20 to a light blue */
      .actions-list li { color: #1e3a8a; } /* From text-secondary to a darker blue for readability */
      .whitespace-pre-wrap { white-space: pre-wrap; }
    </style></head><body>`;
    html += `<h1>Your Reframing Journey</h1>`;

    if (state.userInputThought) html += `<div class="section"><h3>Original Thought</h3><p class="thought-original whitespace-pre-wrap">${state.userInputThought}</p></div>`;
    if (state.catchResult) html += `<div class="section"><h3>Caught Thought Summary</h3><p class="whitespace-pre-wrap">${state.catchResult.summary}</p></div>`;

    if (state.reflectResult) {
      html += `<div class="section"><h3>Emotional Reflection</h3>`;
      if (state.reflectResult.emotions?.length > 0) html += `<p><strong>Identified Emotions:</strong> ${state.reflectResult.emotions.map(e => `<span class="badge badge-secondary">${e}</span>`).join(' ')}</p>`;
      if (state.reflectResult.underlyingRules?.length > 0) {
        html += `<p><strong>Underlying Rules/Beliefs:</strong></p><ul>${state.reflectResult.underlyingRules.map(r => `<li class="whitespace-pre-wrap">${r}</li>`).join('')}</ul>`;
      }
      if (state.reflectResult.summary) html += `<p><strong>AI Summary:</strong></p><p class="whitespace-pre-wrap">${state.reflectResult.summary}</p>`;
      html += `</div>`;
    }

    if (state.analyzeResult) {
      html += `<div class="section"><h3>Cognitive Analysis</h3>`;
      if (state.analyzeResult.summary) html += `<p class="whitespace-pre-wrap">${state.analyzeResult.summary}</p>`;
      if (state.analyzeResult.distortions?.length > 0) {
        html += `<p><strong>Identified Distortions:</strong></p><ul>${state.analyzeResult.distortions.map(d => `<li><strong>${d.name}:</strong> ${d.explanation}</li>`).join('')}</ul>`;
      } else {
        html += `<p>No specific distortions identified.</p>`
      }
      html += `</div>`;
    }
    
    html += `<div class="section"><h3>Your Core Values</h3>`;
    if (state.userValues && state.userValues.trim() !== "") {
      html += `<p>${state.userValues.split(',').map(v => `<span class="badge badge-values">${v.trim()}</span>`).join(' ')}</p>`;
    } else {
      html += `<p><em>General positive principles were considered.</em></p>`;
    }
    html += `</div>`;

    if (state.flipResult) {
        html += `<div class="section"><h3>Reframed Thought</h3><p class="thought-reframed whitespace-pre-wrap">${state.flipResult.reframedThought}</p></div>`;
    }
    
    if (state.tryResult && state.tryResult.actions && state.tryResult.actions.length > 0) {
        html += `<div class="section"><h3>Suggested Actions</h3><ul class="actions-list list-disc list-inside">${state.tryResult.actions.map(action => `<li class="whitespace-pre-wrap">${action}</li>`).join('')}</ul></div>`;
    } else if (state.flipResult) {
        html += `<div class="section"><h3>Suggested Actions</h3><p><em>No specific actions were generated for this reframed thought.</em></p></div>`;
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
        if (currentStep === 5 && flipResult && !tryResult) loadingText = "Suggesting actions...";
        return <LoadingSpinner text={loadingText} />;
    }

    switch (currentStep) {
      case 1:
        return <StepCatch onThoughtSubmit={handleThoughtSubmit} isLoading={isLoading && !catchResult} catchResult={catchResult} initialUserInputThought={userInputThought} />;
      case 2:
        if (reflectResult) return <StepReflect reflectResult={reflectResult} />;
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 1. If AI is processing, please wait.</div>;
      case 3:
        if (analyzeResult) return <StepAnalyze analyzeResult={analyzeResult} />;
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
        if (flipResult && !isLoading) return <div className="text-center p-4 text-muted-foreground">AI is preparing suggestions. If this persists, there might be an issue.</div>;
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 4. Reframed thought is needed to suggest actions.</div>;
      default:
        return <p>Unknown step.</p>;
    }
  };
  
  useEffect(() => {
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult, flipResult, tryResult } = state;
    if (isLoading || viewingSummary) return; 

    if (currentStep === 2 && catchResult && !reflectResult) {
      processAiForCurrentStep();
    } else if (currentStep === 3 && reflectResult && !analyzeResult) {
      processAiForCurrentStep();
    } else if (currentStep === 5 && flipResult && !tryResult) { 
      // This will be triggered after flipResult is set (from step 4 AI processing) 
      // AND we advance to step 5
      processAiForCurrentStep();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, state.isLoading, state.catchResult, state.reflectResult, state.analyzeResult, state.flipResult, state.tryResult, viewingSummary]);


  let buttonText = "Next Step";
  let isAiActionButton = false; 

  if (state.isLoading && (
      (state.currentStep === 1 && !state.catchResult) || 
      (state.currentStep === 4 && !state.flipResult) || 
      (state.currentStep === 5 && state.flipResult && !state.tryResult) 
     )) {
    buttonText = "Processing...";
  } else if (state.currentStep === 4 && !state.flipResult) {
    buttonText = "Generate Reframed Thought";
    isAiActionButton = true;
  }


  const nextButtonShouldBeHidden = viewingSummary || 
                                  (state.currentStep === 1 && !state.catchResult && state.userInputThought.trim() === "") || 
                                  (state.currentStep === 1 && state.isLoading && !state.catchResult) || 
                                  (state.currentStep === 4 && state.flipResult && !state.tryResult && state.isLoading) || // Hide "Next" if auto-processing try from flip
                                  (state.currentStep === STEPS_CONFIG.length && state.tryResult); 

  const isNextDisabled = state.isLoading || 
                         (state.currentStep === 1 && !state.userInputThought.trim() && !state.catchResult) || 
                         (!isAiActionButton && ( 
                            (state.currentStep === 1 && !state.catchResult) || 
                            (state.currentStep === 2 && !state.reflectResult) ||
                            (state.currentStep === 3 && !state.analyzeResult) ||
                            // On step 4, "Next Step" button is only enabled if both flip and try results are present (for navigation)
                            // Otherwise, the button is "Generate Reframed Thought"
                            (state.currentStep === 4 && (!state.flipResult || !state.tryResult)) 
                         ));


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
            {(buttonText === "Next Step" || buttonText === "Generate Reframed Thought") && !state.isLoading && (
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

    