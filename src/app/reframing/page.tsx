
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { catchThought } from "@/ai/flows/thought-catching";
import { emotionalReflection } from "@/ai/flows/emotional-reflection";
import { analyzeCognitiveDistortions } from "@/ai/flows/cognitive-analysis";
import { reframeThought } from "@/ai/flows/thought-reframing";
import { suggestAction } from "@/ai/flows/action-suggestion";
import type { ReframingState, ReframingStep, EditableBelief } from "@/types";
import StepCatch from "@/components/steps/StepCatch";
import StepReflect from "@/components/steps/StepReflect";
import StepAnalyze from "@/components/steps/StepAnalyze";
import StepFlip from "@/components/steps/StepFlip";
import StepTry from "@/components/steps/StepTry";
import StepIndicator from "@/components/StepIndicator";
import LoadingSpinner from "@/components/LoadingSpinner";
import EditableThoughtPreview from "@/components/EditableThoughtPreview";
import ReframingSummary from "@/components/ReframingSummary";
import { PenSquare, Lightbulb, SearchCheck, RotateCw, CheckSquare, AlertTriangle, ChevronLeft, ChevronRight, RotateCcw, Eye, Wand2, ListChecks } from "lucide-react";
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
      catchResult: null, 
      reflectResult: null,
      analyzeResult: null,
      flipResult: null,
      tryResult: null,
      currentStep: 1, // Explicitly set to 1, then advance after catch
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
        // This is for the "Flip" step initiated from StepFlip component's button
        if (!userValues.trim() && analyzeResult) { 
            toast({
                title: "Consider Values",
                description: "No specific values selected. The AI will use general positive principles for reframing. You can add values for a more personalized result.",
                duration: 5000, 
            });
        }
        if (!reflectResult?.summary || !analyzeResult?.summary) {
            handleError("Missing reflection or analysis summary for reframing.", "Flip");
            return;
        }
        const reframeInput = {
          originalThought: userInputThought,
          userValues: userValues,
          catchSummary: catchResult.summary,
          reflectSummary: reflectResult.summary, 
          analyzeSummary: analyzeResult.summary, 
        };
        const result_flip = await reframeThought(reframeInput);
        // After flip, isLoading remains true as we auto-trigger suggestAction
        setState((prev) => ({ ...prev, flipResult: result_flip })); 
        // Auto-trigger action suggestion after flip
        const result_try = await suggestAction({ reframedThought: result_flip.reframedThought });
        setState((prev) => ({ ...prev, tryResult: result_try, isLoading: false }));

      } else if (currentStep === 4 && flipResult && !state.tryResult) {
        // This is for "Suggest Actions" button or auto-trigger if navigating to step 5
        const result_try = await suggestAction({ reframedThought: flipResult.reframedThought });
        setState((prev) => ({ ...prev, tryResult: result_try, isLoading: false }));
      }
       else {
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
        flipResult: hasValuesChanged && prev.flipResult ? null : prev.flipResult,
        tryResult: hasValuesChanged && prev.tryResult ? null : prev.tryResult,
      };
    });
  };

  const handleUnderlyingRulesChange = (updatedRules: EditableBelief[]) => {
    setState(prev => ({
      ...prev,
      reflectResult: prev.reflectResult ? { ...prev.reflectResult, underlyingRules: updatedRules } : null,
    }));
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
      setViewingSummary(false); 
      return;
    }
    if (state.currentStep > 1) {
      setState(prev => ({...prev, currentStep: prev.currentStep - 1, error: null}));
    }
  };
  
 const handleNextStepButton = () => {
    if (state.isLoading) return;

    // Catch Step (Step 1)
    if (state.currentStep === 1) {
      if (state.catchResult) { 
        setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
      } else if (!state.userInputThought.trim()) { 
        toast({ title: "Input Required", description: "Please enter a thought to catch." });
      }
      // If no catch result and thought is present, user should click "Catch Thought" button in StepCatch
      return;
    }
    
    // Reflect (2) & Analyze (3) Steps
    if (state.currentStep === 2 || state.currentStep === 3) {
        if ((state.currentStep === 2 && state.reflectResult) || (state.currentStep === 3 && state.analyzeResult)) {
            setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
        } else {
            toast({title: "Data Missing", description: "Previous step data not loaded. Please wait or go back."});
        }
        return;
    }

    // Flip Step (Step 4)
    if (state.currentStep === 4) {
      if (state.flipResult && !state.tryResult) { // "Suggest Actions" button was clicked
        processAiForCurrentStep(); // This will trigger the 'try' part of the AI
        return;
      }
      if (state.flipResult && state.tryResult) { // Both flip and try are done, advance to step 5
        setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
        return;
      }
      // If !flipResult, user needs to click "Generate Reframed Thought" within StepFlip.
      // The main "Next" button should be disabled or hidden in this case.
      return;
    }

    // For any other step before the last one, just advance
    if (state.currentStep < STEPS_CONFIG.length) {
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
      .actions-list { background-color: #eff6ff; padding: 15px; border-radius: 4px; } 
      .actions-list li { color: #1e3a8a; } 
      .whitespace-pre-wrap { white-space: pre-wrap; }
    </style></head><body>`;
    html += `<h1>Your Reframing Journey</h1>`;

    if (state.userInputThought) html += `<div class="section"><h3>Original Thought</h3><p class="thought-original whitespace-pre-wrap">${state.userInputThought}</p></div>`;
    if (state.catchResult) html += `<div class="section"><h3>Caught Thought Summary</h3><p class="whitespace-pre-wrap">${state.catchResult.summary}</p></div>`;

    if (state.reflectResult) {
      html += `<div class="section"><h3>Emotional Reflection</h3>`;
      if (state.reflectResult.emotions?.length > 0) html += `<p><strong>Identified Emotions:</strong> ${state.reflectResult.emotions.map(e => `<span class="badge badge-secondary">${e}</span>`).join(' ')}</p>`;
      if (state.reflectResult.underlyingRules?.length > 0) {
        html += `<p><strong>Underlying Rules/Beliefs:</strong></p><ul>${state.reflectResult.underlyingRules.map(r => `<li class="whitespace-pre-wrap">${r.text}</li>`).join('')}</ul>`;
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
      (currentStep === 4 && !flipResult && !tryResult) || // Loading for Flip (and subsequently Try)
      (currentStep === 4 && flipResult && !tryResult) || // Loading specifically for Try after Flip is done
      (currentStep === 5 && flipResult && !tryResult)  // Navigated to step 5, but Try is still loading
    );

    if (isLoadingForCurrentStepData) {
        let loadingText = `AI is working on Step ${currentStep}: ${STEPS_CONFIG[currentStep-1].name}...`;
        if (currentStep === 1) loadingText = "Catching your thought...";
        if (currentStep === 2) loadingText = "Reflecting on emotions...";
        if (currentStep === 3) loadingText = "Analyzing patterns...";
        if (currentStep === 4 && !flipResult) loadingText = "Generating reframed thought & actions...";
        if (currentStep === 4 && flipResult && !tryResult) loadingText = "Suggesting actions...";
        if (currentStep === 5 && flipResult && !tryResult) loadingText = "Suggesting actions...";
        return <LoadingSpinner text={loadingText} />;
    }

    switch (currentStep) {
      case 1:
        return <StepCatch onThoughtSubmit={handleThoughtSubmit} isLoading={isLoading && !catchResult} catchResult={catchResult} initialUserInputThought={userInputThought} />;
      case 2:
        if (reflectResult) return <StepReflect reflectResult={reflectResult} onUnderlyingRulesChange={handleUnderlyingRulesChange} />;
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 1. If AI is processing, please wait.</div>;
      case 3:
        if (analyzeResult) return <StepAnalyze analyzeResult={analyzeResult} />;
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 2. If AI is processing, please wait.</div>;
      case 4:
        return <StepFlip 
                  flipResult={flipResult} 
                  userValues={userValues} 
                  onUserValuesChange={handleUserValuesChange}
                  isProcessingFlip={isLoading && !flipResult} 
                  onGenerateReframedThought={processAiForCurrentStep} // Pass the AI processing function
               />;
      case 5:
        if (tryResult) return <StepTry tryResult={tryResult} />;
        // If flipResult exists but tryResult doesn't, it means Try step is loading or failed.
        // isLoading check is important here.
        if (flipResult && !isLoading) return <div className="text-center p-4 text-muted-foreground">AI is preparing suggestions. If this persists, there might be an issue.</div>;
        if (flipResult && isLoading && !tryResult) return <LoadingSpinner text="Suggesting actions..." />
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 4. Reframed thought is needed to suggest actions.</div>;
      default:
        return <p>Unknown step.</p>;
    }
  };
  
  useEffect(() => {
    // Auto-trigger AI processing for steps 2, 3 if data is missing
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult, flipResult, tryResult } = state;
    if (isLoading || viewingSummary) return; 

    if (currentStep === 2 && catchResult && !reflectResult) {
      processAiForCurrentStep();
    } else if (currentStep === 3 && reflectResult && !analyzeResult) {
      processAiForCurrentStep();
    } else if (currentStep === 5 && flipResult && !tryResult) { 
      // This condition handles auto-loading actions when user navigates to Step 5
      // or if "Suggest Actions" button was clicked and processing started.
      processAiForCurrentStep();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, state.isLoading, state.catchResult, state.reflectResult, state.analyzeResult, state.flipResult, state.tryResult, viewingSummary]);

  // --- Bottom Navigation Button Logic ---
  let navButtonText = "Next Step";
  let navButtonIcon = <ChevronRight className="ml-2 h-4 w-4" />;
  let navButtonAction = handleNextStepButton;
  let navButtonDisabled = state.isLoading;
  let navButtonHidden = viewingSummary;

  if (state.currentStep === 1) {
    navButtonDisabled = state.isLoading || !state.catchResult;
  } else if (state.currentStep === 2) {
    navButtonDisabled = state.isLoading || !state.reflectResult;
  } else if (state.currentStep === 3) {
    navButtonDisabled = state.isLoading || !state.analyzeResult;
  } else if (state.currentStep === 4) {
    if (!state.flipResult) {
      // User must click "Generate Reframed Thought" within StepFlip.
      navButtonDisabled = true; 
    } else if (state.flipResult && !state.tryResult) {
      navButtonText = "Suggest Actions";
      navButtonIcon = state.isLoading ? <></> : <ListChecks className="ml-2 h-4 w-4" />;
      // Action is already set to handleNextStepButton which calls processAiForCurrentStep
    } else if (state.flipResult && state.tryResult) {
      // Already have both, "Next Step" to go to step 5
      navButtonDisabled = state.isLoading;
    }
  } else if (state.currentStep === STEPS_CONFIG.length) {
    // On the last step (Try)
    navButtonHidden = true; // No "Next" button, only "View Summary" or "Start Over"
  }
  
  if (state.isLoading) {
    navButtonText = "Processing...";
    navButtonIcon = <LoadingSpinner size={16} />;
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
        
        {!navButtonHidden && (
          <Button onClick={navButtonAction} disabled={navButtonDisabled}>
            {navButtonText}
            {navButtonIcon}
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
