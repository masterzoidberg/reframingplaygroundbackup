
"use client";

import type { SuggestActionOutput, SelectedAction } from "@/types";
import AiOutputCard from "@/components/AiOutputCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckSquare, ListChecks, PlusCircle, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";

interface StepTryProps {
  tryResult: SuggestActionOutput;
  selectedActions: SelectedAction[];
  onSelectedActionsChange: (actions: SelectedAction[]) => void;
}

export default function StepTry({ tryResult, selectedActions, onSelectedActionsChange }: StepTryProps) {
  const [customActionText, setCustomActionText] = useState("");

  const handleCheckboxChange = (actionText: string, checked: boolean) => {
    let updatedActions: SelectedAction[];
    if (checked) {
      updatedActions = [...selectedActions, { text: actionText, isCustom: false }];
    } else {
      updatedActions = selectedActions.filter(sa => !(sa.text === actionText && !sa.isCustom));
    }
    onSelectedActionsChange(updatedActions);
  };

  const handleAddCustomAction = () => {
    if (customActionText.trim()) {
      const newAction: SelectedAction = { text: customActionText.trim(), isCustom: true };
      onSelectedActionsChange([...selectedActions, newAction]);
      setCustomActionText("");
    }
  };
  
  const handleRemoveCustomAction = (actionText: string) => {
     const updatedActions = selectedActions.filter(sa => !(sa.text === actionText && sa.isCustom));
     onSelectedActionsChange(updatedActions);
  };

  // Helper to check if an AI-suggested action is selected
  const isAiActionSelected = (actionText: string) => {
    return selectedActions.some(sa => sa.text === actionText && !sa.isCustom);
  };

  const customAddedActions = selectedActions.filter(sa => sa.isCustom);

  return (
    <div className="w-full"> 
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <CheckSquare className="w-7 h-7" />
          Step 5: Try New Actions
        </h2>
        <p className="text-muted-foreground">
          Select actions you'd like to try, or add your own. These will be included in your summary.
        </p>
      </div>
      <div>
        <AiOutputCard title="AI Suggested Actions" icon={ListChecks}>
          {tryResult.actions && tryResult.actions.length > 0 ? (
            <ul className="space-y-3">
              {tryResult.actions.map((action, index) => (
                <li key={index} className="flex items-start space-x-3">
                  <Checkbox
                    id={`action-${index}`}
                    checked={isAiActionSelected(action)}
                    onCheckedChange={(checked) => handleCheckboxChange(action, !!checked)}
                    className="mt-1"
                  />
                  <Label htmlFor={`action-${index}`} className="text-base whitespace-pre-wrap font-normal flex-1 cursor-pointer">
                    {action}
                  </Label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-base text-muted-foreground">No specific actions suggested by AI, or AI is still processing.</p>
          )}
        </AiOutputCard>

        <div className="mt-6 space-y-4">
            <h3 className="text-lg font-semibold text-foreground/90">Your Custom Actions</h3>
            {customAddedActions.length > 0 && (
                 <ul className="space-y-2">
                    {customAddedActions.map((action, index) => (
                        <li key={`custom-${index}`} className="flex items-center justify-between p-2 border rounded-md bg-muted/50">
                            <span className="text-sm whitespace-pre-wrap">{action.text}</span>
                            <Button variant="ghost" size="sm" onClick={() => handleRemoveCustomAction(action.text)} aria-label="Remove custom action">
                                <Trash2 className="w-4 h-4 text-destructive"/>
                            </Button>
                        </li>
                    ))}
                 </ul>
            )}
          <div className="flex items-end gap-2">
            <div className="flex-grow">
              <Label htmlFor="customActionInput" className="text-sm font-medium">Add Another Action</Label>
              <Input
                id="customActionInput"
                value={customActionText}
                onChange={(e) => setCustomActionText(e.target.value)}
                placeholder="e.g., Talk to a friend about this"
                className="mt-1"
              />
            </div>
            <Button onClick={handleAddCustomAction} disabled={!customActionText.trim()}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
