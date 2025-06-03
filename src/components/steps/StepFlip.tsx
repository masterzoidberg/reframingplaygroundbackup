
"use client";

import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";
import AiOutputCard from "@/components/AiOutputCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RotateCw, CheckCircle, Circle } from "lucide-react";
import type { ChangeEvent } from "react";
import { useState, useEffect } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import { cn } from "@/lib/utils";

interface CoreValue {
  name: string;
  definition: string;
}

const ALL_CORE_VALUES: CoreValue[] = [
  { name: "Growth", definition: "Continuous personal or professional development and learning." },
  { name: "Connection", definition: "Meaningful relationships and a sense of belonging." },
  { name: "Authenticity", definition: "Being true to oneself and one's values." },
  { name: "Courage", definition: "Facing fears and challenges with bravery." },
  { name: "Self-Compassion", definition: "Treating oneself with kindness and understanding." },
  { name: "Creativity", definition: "Expressing oneself through imagination and original ideas." },
  { name: "Resilience", definition: "The ability to recover quickly from difficulties." },
  { name: "Gratitude", definition: "Appreciating and being thankful for what one has." },
  { name: "Curiosity", definition: "A strong desire to learn or know something." },
  { name: "Integrity", definition: "Adhering to moral and ethical principles." },
  { name: "Kindness", definition: "The quality of being friendly, generous, and considerate." },
  { name: "Mindfulness", definition: "Being present and fully engaged in the current moment." },
  { name: "Justice", definition: "Fairness and righteousness in treatment and behavior." },
  { name: "Wisdom", definition: "The quality of having experience, knowledge, and good judgment." },
  { name: "Humor", definition: "The ability to perceive, appreciate, or express what is funny." },
  { name: "Adventure", definition: "Willingness to take risks and try new experiences." }
];

const VALUES_PER_PAGE = 8; // Changed from 4 to 8
const MAX_SELECTED_VALUES = 8;

interface StepFlipProps {
  flipResult: ReframeThoughtOutput | null;
  userValues: string; // This will now be a comma-separated string from selectedValues
  onUserValuesChange: (values: string) => void;
  isProcessingNextStep: boolean;
}

export default function StepFlip({ flipResult, userValues, onUserValuesChange, isProcessingNextStep }: StepFlipProps) {
  const [showCustomValueSelector, setShowCustomValueSelector] = useState(false);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [localUserValuesInput, setLocalUserValuesInput] = useState(userValues);


  useEffect(() => {
    // Sync selectedValues with userValues prop if it changes externally
    // or when switching between custom/general and an existing flipResult is present
    const propValues = userValues ? userValues.split(',').map(v => v.trim()).filter(v => v) : [];
    if (JSON.stringify(propValues) !== JSON.stringify(selectedValues)) {
        setSelectedValues(propValues);
        if (!showCustomValueSelector) {
            setLocalUserValuesInput(userValues);
        }
    }
  }, [userValues, showCustomValueSelector]);

  const handleToggleCustomSelector = () => {
    const newShowCustom = !showCustomValueSelector;
    setShowCustomValueSelector(newShowCustom);
    if (!newShowCustom) { // Switching back to general/manual input
      setSelectedValues([]); // Clear interactive selections
      onUserValuesChange(localUserValuesInput); // Use manual input field content
    } else { // Switching to custom selector
      setLocalUserValuesInput(selectedValues.join(', ')); // Sync manual input with current selections
      onUserValuesChange(selectedValues.join(', '));
    }
  };

  const handleValueCardClick = (valueName: string) => {
    if (flipResult) return; // Don't allow changes if result is already shown

    const newSelectedValues = selectedValues.includes(valueName)
      ? selectedValues.filter(v => v !== valueName)
      : [...selectedValues, valueName];

    if (newSelectedValues.length <= MAX_SELECTED_VALUES) {
      setSelectedValues(newSelectedValues);
      onUserValuesChange(newSelectedValues.join(', '));
      setLocalUserValuesInput(newSelectedValues.join(', ')); // Keep manual input in sync
    }
  };
  
  const handleManualUserValuesInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newValues = event.target.value;
    setLocalUserValuesInput(newValues);
    onUserValuesChange(newValues); // Directly update parent state
    // Optionally, try to sync with selectedValues if format matches
    const parsedValues = newValues.split(',').map(v => v.trim()).filter(v => v);
    if (parsedValues.every(pv => ALL_CORE_VALUES.some(av => av.name === pv))) {
         if (JSON.stringify(parsedValues) !== JSON.stringify(selectedValues)) {
            setSelectedValues(parsedValues.slice(0, MAX_SELECTED_VALUES));
         }
    }
  };


  const paginatedValues = ALL_CORE_VALUES.slice(currentPage * VALUES_PER_PAGE, (currentPage + 1) * VALUES_PER_PAGE);

  const handleShowMoreValues = () => {
    setCurrentPage((prevPage) => (prevPage + 1) % Math.ceil(ALL_CORE_VALUES.length / VALUES_PER_PAGE));
  };
  
  const isSelectionDisabled = isProcessingNextStep || !!flipResult;

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <RotateCw className="w-7 h-7" />
          Step 4: Flip Your Thought
        </h2>
        <p className="text-muted-foreground">
          The AI will help reframe your thought. You can guide it with your core values.
        </p>
      </div>
      <div className="space-y-6">
        {!showCustomValueSelector ? (
          <div className="space-y-2">
            <Label htmlFor="userValuesManual">Your Core Values (optional, comma-separated)</Label>
            <Input
              id="userValuesManual"
              placeholder="e.g., Growth, Connection, Authenticity"
              value={localUserValuesInput}
              onChange={handleManualUserValuesInputChange}
              className="text-base"
              aria-label="Enter your core values"
              disabled={isSelectionDisabled}
            />
            <p className="text-xs text-muted-foreground">
              If left blank or using general values, the AI will consider broadly positive principles.
            </p>
            <Button variant="link" onClick={handleToggleCustomSelector} disabled={isSelectionDisabled} className="p-0 h-auto">
              Or, Choose from a List
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Button variant="link" onClick={handleToggleCustomSelector} disabled={isSelectionDisabled} className="p-0 h-auto">
                Enter values manually or use general
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Select up to {MAX_SELECTED_VALUES} values that resonate with you. These will help guide the AI.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {paginatedValues.map(value => (
                <Card
                  key={value.name}
                  onClick={() => !isSelectionDisabled && handleValueCardClick(value.name)}
                  className={cn(
                    "cursor-pointer hover:shadow-md transition-all",
                    selectedValues.includes(value.name) && "ring-2 ring-primary border-primary",
                    isSelectionDisabled && "opacity-70 cursor-not-allowed"
                  )}
                >
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base font-semibold">{value.name}</CardTitle>
                    {selectedValues.includes(value.name) 
                        ? <CheckCircle className="w-5 h-5 text-primary" /> 
                        : <Circle className="w-5 h-5 text-muted-foreground" />
                    }
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{value.definition}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            { ALL_CORE_VALUES.length > VALUES_PER_PAGE && (
                <div className="flex justify-center">
                    <Button variant="outline" onClick={handleShowMoreValues} disabled={isSelectionDisabled}>
                        Show More Values
                    </Button>
                </div>
            )}
            {selectedValues.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2">Selected values ({selectedValues.length}/{MAX_SELECTED_VALUES}):</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedValues.map(val => (
                    <Badge key={val} variant="secondary" className="bg-secondary/80">
                      {val}
                      {!isSelectionDisabled && 
                        <button 
                            onClick={() => handleValueCardClick(val)} 
                            className="ml-1.5 text-secondary-foreground hover:text-destructive text-xs"
                            aria-label={`Remove ${val}`}>
                            &times;
                        </button>
                      }
                    </Badge>
                  ))}
                </div>
              </div>
            )}
             {selectedValues.length === 0 && !isSelectionDisabled && (
                <p className="text-sm text-center text-muted-foreground">No specific values selected. General positive principles will be considered by the AI.</p>
             )}
          </div>
        )}

        {isProcessingNextStep && !flipResult && <LoadingSpinner text="AI is generating a reframed thought..." />}

        {flipResult && (
          <AiOutputCard title="Reframed Thought" icon={RotateCw} className="mt-6">
            <p className="text-lg font-semibold mb-2 whitespace-pre-wrap">{flipResult.reframedThought}</p>
            {flipResult.nextAction && (
                 <div>
                    <h4 className="font-semibold mt-4 mb-1 text-foreground/90">Initial Suggested Action:</h4>
                    <p className="text-sm whitespace-pre-wrap">{flipResult.nextAction}</p>
                </div>
            )}
          </AiOutputCard>
        )}
        {!flipResult && !isProcessingNextStep && (
          <div className="text-center text-muted-foreground p-4 border border-dashed rounded-md">
            Click "Generate Reframed Thought" below to proceed.
          </div>
        )}
      </div>
    </div>
  );
}

