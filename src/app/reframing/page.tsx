
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { catchThought } from "@/ai/flows/thought-catching";
import { emotionalReflection } from "@/ai/flows/emotional-reflection";
import { analyzeCognitiveDistortions } from "@/ai/flows/cognitive-analysis";
import { reframeThought } from "@/ai/flows/thought-reframing";
import { suggestAction } from "@/ai/flows/action-suggestion";
import type { ReframingState, ReframingStep, EditableBelief, SelectedAction } from "@/types";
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
  trySelectedActions: [],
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
      trySelectedActions: [],
      currentStep: 1, 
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
        setState((prev) => ({ ...prev, flipResult: result_flip, isLoading: true })); // Keep loading for try step
        
        const result_try = await suggestAction({ reframedThought: result_flip.reframedThought });
        setState((prev) => ({ ...prev, tryResult: result_try, isLoading: false }));

      } else if (currentStep === 4 && flipResult && !state.tryResult) { // Triggered by "Suggest Actions" button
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
        trySelectedActions: hasValuesChanged && prev.tryResult ? [] : prev.trySelectedActions,
      };
    });
  };

  const handleUnderlyingRulesChange = (updatedRules: EditableBelief[]) => {
    setState(prev => ({
      ...prev,
      reflectResult: prev.reflectResult ? { ...prev.reflectResult, underlyingRules: updatedRules } : null,
    }));
  };

  const handleBeliefRatingChange = (beliefId: string, rating: number) => {
    setState(prev => ({
      ...prev,
      reflectResult: prev.reflectResult
        ? {
            ...prev.reflectResult,
            underlyingRules: prev.reflectResult.underlyingRules.map(rule =>
              rule.id === beliefId ? { ...rule, rating } : rule
            ),
          }
        : null,
    }));
  };

  const handleSelectedTryActionsChange = (actions: SelectedAction[]) => {
    setState(prev => ({ ...prev, trySelectedActions: actions }));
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
      trySelectedActions: [],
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

    if (state.currentStep === 1) {
      if (state.catchResult) { 
        setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
      } else if (!state.userInputThought.trim()) { 
        toast({ title: "Input Required", description: "Please enter a thought to catch." });
      }
      return;
    }
    
    if (state.currentStep === 2 || state.currentStep === 3) {
        if ((state.currentStep === 2 && state.reflectResult) || (state.currentStep === 3 && state.analyzeResult)) {
            setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
        } else {
            toast({title: "Data Missing", description: "Previous step data not loaded. Please wait or go back."});
        }
        return;
    }

    if (state.currentStep === 4) {
      if (state.flipResult && !state.tryResult) { 
        processAiForCurrentStep(); // Trigger 'try' part
        return;
      }
      if (state.flipResult && state.tryResult) { // Both done, advance
        setState(prev => ({ ...prev, currentStep: prev.currentStep + 1, error: null }));
        return;
      }
      return;
    }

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
      .stars { color: #FFB300; }
    </style></head><body>`;
    html += `<h1>Your Reframing Journey</h1>`;

    if (state.userInputThought) html += `<div class="section"><h3>Original Thought</h3><p class="thought-original whitespace-pre-wrap">${state.userInputThought}</p></div>`;
    if (state.catchResult) html += `<div class="section"><h3>Caught Thought Summary</h3><p class="whitespace-pre-wrap">${state.catchResult.summary}</p></div>`;

    if (state.reflectResult) {
      html += `<div class="section"><h3>Emotional Reflection</h3>`;
      if (state.reflectResult.emotions?.length > 0) html += `<p><strong>Identified Emotions:</strong> ${state.reflectResult.emotions.map(e => `<span class="badge badge-secondary">${e}</span>`).join(' ')}</p>`;
      if (state.reflectResult.underlyingRules?.length > 0) {
        html += `<p><strong>Underlying Rules/Beliefs:</strong></p><ul>${state.reflectResult.underlyingRules.map(r => {
            let starsHtml = r.rating ? `<span class="stars"> ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>` : '';
            return `<li class="whitespace-pre-wrap">${r.text}${starsHtml}</li>`;
        }).join('')}</ul>`;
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
    
    if (state.trySelectedActions && state.trySelectedActions.length > 0) {
        html += `<div class="section"><h3>Selected Actions to Try</h3><ul class="actions-list list-disc list-inside">${state.trySelectedActions.map(action => `<li class="whitespace-pre-wrap">${action.text} ${action.isCustom ? '(Custom)' : ''}</li>`).join('')}</ul></div>`;
    } else if (state.flipResult) {
        html += `<div class="section"><h3>Selected Actions to Try</h3><p><em>No specific actions were selected or added.</em></p></div>`;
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
    const { currentStep, isLoading, catchResult, reflectResult, analyzeResult, flipResult, tryResult, userValues, userInputThought, trySelectedActions } = state;
    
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
      (currentStep === 4 && !flipResult && !tryResult) || 
      (currentStep === 4 && flipResult && !tryResult) || 
      (currentStep === 5 && flipResult && !tryResult)  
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
        if (reflectResult) return <StepReflect reflectResult={reflectResult} onUnderlyingRulesChange={handleUnderlyingRulesChange} onBeliefRatingChange={handleBeliefRatingChange} />;
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 1. If AI is processing, please wait.</div>;
      case 3:
        if (analyzeResult) return <StepAnalyze analyzeResult={analyzeResult} />;
        return <div className="text-center p-4 text-muted-foreground">Please complete Step 2. If AI is processing, please wait.</div>;
      case 4:
        return <StepFlip 
                  flipResult={flipResult} 
                  userValues={userValues} 
                  onUserValuesChange={handleUserValuesChange}
                  isProcessingFlip={isLoading && (!flipResult || (flipResult && !tryResult))} 
                  onGenerateReframedThought={processAiForCurrentStep}
               />;
      case 5:
        if (tryResult) return <StepTry tryResult={tryResult} selectedActions={trySelectedActions} onSelectedActionsChange={handleSelectedTryActionsChange} />;
        if (flipResult && !isLoading) return <div className="text-center p-4 text-muted-foreground">AI is preparing suggestions. If this persists, there might be an issue.</div>;
        if (flipResult && isLoading && !tryResult) return <LoadingSpinner text="Suggesting actions..." />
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
      processAiForCurrentStep();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, state.isLoading, state.catchResult, state.reflectResult, state.analyzeResult, state.flipResult, state.tryResult, viewingSummary]);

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
      navButtonDisabled = true; 
    } else if (state.flipResult && !state.tryResult) {
      navButtonText = "Suggest Actions";
      navButtonIcon = state.isLoading ? <></> : <ListChecks className="ml-2 h-4 w-4" />;
    } else if (state.flipResult && state.tryResult) {
      navButtonDisabled = state.isLoading;
    }
  } else if (state.currentStep === STEPS_CONFIG.length) {
    navButtonHidden = true;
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
            {!viewingSummary && state.currentStep === STEPS_CONFIG.length && <p className="text-lg font-semibold text-primary mb-2">You've completed the reframing process!</p>}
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
