
"use client";

import type { ReframeThoughtOutput } from "@/ai/flows/thought-reframing";
import AiOutputCard from "@/components/AiOutputCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RotateCw, CheckCircle, Circle, PlusCircle, Wand2 } from "lucide-react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useState, useEffect } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface CoreValue {
  name: string;
  definition: string;
}

const ALL_CORE_VALUES_UNSORTED: CoreValue[] = [
  { name: "Accountability", definition: "Owning decisions and consequences" },
  { name: "Adaptability", definition: "Adjusting quickly to change" },
  { name: "Appreciation", definition: "Valuing people and contributions" },
  { name: "Authenticity", definition: "Being genuine and true to self" },
  { name: "Balance", definition: "Keeping work, rest, and relationships proportional" },
  { name: "Compassion", definition: "Acting to relieve others’ suffering" },
  { name: "Courage", definition: "Facing risk or fear with resolve" },
  { name: "Creativity", definition: "Generating original, useful ideas" },
  { name: "Curiosity", definition: "Seeking new knowledge and understanding" },
  { name: "Dedication", definition: "Committing fully to goals and tasks" },
  { name: "Diversity", definition: "Valuing varied backgrounds and perspectives" },
  { name: "Empathy", definition: "Understanding and sharing others’ feelings" },
  { name: "Excellence", definition: "Consistently surpassing standards" },
  { name: "Fairness", definition: "Treating everyone impartially and justly" },
  { name: "Flexibility", definition: "Changing plans smoothly when needed" },
  { name: "Freedom", definition: "Acting without undue constraints" },
  { name: "Growth", definition: "Continuously improving skills and character" },
  { name: "Honesty", definition: "Speaking and acting truthfully" },
  { name: "Humility", definition: "Recognizing limits without arrogance" },
  { name: "Inclusion", definition: "Ensuring everyone feels welcomed and valued" },
  { name: "Innovation", definition: "Applying new ideas to create value" },
  { name: "Integrity", definition: "Aligning actions with moral principles" },
  { name: "Justice", definition: "Upholding lawful and ethical rights" },
  { name: "Kindness", definition: "Choosing considerate, helpful behavior" },
  { name: "Knowledge", definition: "Pursuing and applying information wisely" },
  { name: "Leadership", definition: "Guiding others toward shared aims" },
  { name: "Learning", definition: "Acquiring new skills and insights" },
  { name: "Love", definition: "Showing deep care and connection" },
  { name: "Loyalty", definition: "Remaining faithful to people or causes" },
  { name: "Mindfulness", definition: "Remaining aware and present" },
  { name: "Passion", definition: "Bringing energetic enthusiasm to endeavors" },
  { name: "Perseverance", definition: "Persisting despite obstacles" },
  { name: "Professionalism", definition: "Exhibiting competence and reliability" },
  { name: "Purpose", definition: "Acting with clear, meaningful direction" },
  { name: "Quality", definition: "Maintaining high standards of work" },
  { name: "Reliability", definition: "Being dependable; delivering on promises without fluctuation" },
  { name: "Respect", definition: "Honoring others’ dignity and rights" },
  { name: "Responsibility", definition: "Meeting obligations and duties" },
  { name: "Resilience", definition: "Recovering quickly from setbacks" },
  { name: "Security", definition: "Ensuring safety and protection from harm or uncertainty" },
  { name: "Service", definition: "Contributing to others’ wellbeing" },
  { name: "Simplicity", definition: "Favoring straightforward, uncluttered approaches" },
  { name: "Stability", definition: "Providing steady, predictable support and continuity" },
  { name: "Sustainability", definition: "Meeting needs without harming the future" },
  { name: "Teamwork", definition: "Collaborating effectively toward shared goals" },
  { name: "Transparency", definition: "Operating with openness and clarity" },
  { name: "Trust", definition: "Relying on integrity and reliability" },
  { name: "Wisdom", definition: "Applying experience and sound judgment" }
];

const ALL_CORE_VALUES = [...ALL_CORE_VALUES_UNSORTED].sort((a, b) => a.name.localeCompare(b.name));

const VALUES_PER_PAGE = 8;
const MAX_SELECTED_VALUES = 8;

interface StepFlipProps {
  flipResult: ReframeThoughtOutput | null;
  userValues: string;
  onUserValuesChange: (values: string) => void;
  isProcessingFlip: boolean; 
  onGenerateReframedThought: () => void;
}

export default function StepFlip({ flipResult, userValues, onUserValuesChange, isProcessingFlip, onGenerateReframedThought }: StepFlipProps) {
  const { toast } = useToast();
  const [showCustomValueSelector, setShowCustomValueSelector] = useState(false);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [localUserValuesInput, setLocalUserValuesInput] = useState(userValues);
  const [customValueToAdd, setCustomValueToAdd] = useState("");


  useEffect(() => {
    const propValues = userValues ? userValues.split(',').map(v => v.trim()).filter(v => v) : [];
    if (JSON.stringify(propValues) !== JSON.stringify(selectedValues)) {
        setSelectedValues(propValues);
    }
    if (userValues !== localUserValuesInput) {
        setLocalUserValuesInput(userValues);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userValues]);

  const updateParentUserValues = (newValuesArray: string[]) => {
    const newValuesString = newValuesArray.join(', ');
    setSelectedValues(newValuesArray);
    setLocalUserValuesInput(newValuesString);
    onUserValuesChange(newValuesString);
  };

  const handleToggleCustomSelector = () => {
    const newShowCustom = !showCustomValueSelector;
    setShowCustomValueSelector(newShowCustom);
    if (newShowCustom) { 
        const valuesFromManualInput = localUserValuesInput.split(',').map(v => v.trim()).filter(v => v);
        setSelectedValues(valuesFromManualInput.slice(0, MAX_SELECTED_VALUES));
    } else { 
        setLocalUserValuesInput(selectedValues.join(', '));
    }
  };

  const handleValueCardClick = (valueName: string) => {
    if (isProcessingFlip) return;

    const newSelectedValues = selectedValues.includes(valueName)
      ? selectedValues.filter(v => v !== valueName)
      : [...selectedValues, valueName];

    if (newSelectedValues.length <= MAX_SELECTED_VALUES) {
      updateParentUserValues(newSelectedValues);
    } else {
      toast({ title: "Limit Reached", description: `You can select up to ${MAX_SELECTED_VALUES} values.` });
    }
  };
  
  const handleManualUserValuesInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newInputValue = event.target.value;
    setLocalUserValuesInput(newInputValue);
    onUserValuesChange(newInputValue); 
    const potentialSelected = newInputValue.split(',').map(v => v.trim()).filter(v => v);
    setSelectedValues(potentialSelected.slice(0,MAX_SELECTED_VALUES));
  };

  const handleAddCustomValue = () => {
    if (isProcessingFlip) return;
    const trimmedCustomValue = customValueToAdd.trim();
    if (trimmedCustomValue) {
      if (selectedValues.length >= MAX_SELECTED_VALUES) {
        toast({ title: "Limit Reached", description: `You can select up to ${MAX_SELECTED_VALUES} values.`});
        return;
      }
      if (selectedValues.some(sv => sv.toLowerCase() === trimmedCustomValue.toLowerCase())) {
        toast({ title: "Value Exists", description: `"${trimmedCustomValue}" is already selected.`});
        return;
      }
      const newSelectedValues = [...selectedValues, trimmedCustomValue];
      updateParentUserValues(newSelectedValues);
      setCustomValueToAdd("");
    }
  };

  const handleCustomValueInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddCustomValue();
    }
  };

  const paginatedValues = ALL_CORE_VALUES.slice(currentPage * VALUES_PER_PAGE, (currentPage + 1) * VALUES_PER_PAGE);
  const totalPages = Math.ceil(ALL_CORE_VALUES.length / VALUES_PER_PAGE);

  const handleShowMoreValues = () => {
    setCurrentPage((prevPage) => (prevPage + 1) % totalPages);
  };
  
  const isSelectionDisabled = isProcessingFlip;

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
              Enter your values directly, or click below to choose from a list. If blank, general positive principles will be used. Max {MAX_SELECTED_VALUES} values.
            </p>
            <Button variant="link" onClick={handleToggleCustomSelector} disabled={isSelectionDisabled} className="p-0 h-auto text-primary">
              Choose from a List of Core Values
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Button variant="link" onClick={handleToggleCustomSelector} disabled={isSelectionDisabled} className="p-0 h-auto text-primary">
                Enter values manually or use general principles
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Select up to {MAX_SELECTED_VALUES} values that resonate with you, or add your own below.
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
                  <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4 px-4">
                    <CardTitle className="text-base font-semibold">{value.name}</CardTitle>
                    {selectedValues.includes(value.name) 
                        ? <CheckCircle className="w-5 h-5 text-primary" /> 
                        : <Circle className="w-5 h-5 text-muted-foreground" />
                    }
                  </CardHeader>
                  <CardContent className="pb-4 px-4">
                    <p className="text-xs text-muted-foreground">{value.definition}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            { ALL_CORE_VALUES.length > VALUES_PER_PAGE && totalPages > 1 && (
                <div className="flex justify-center">
                    <Button variant="outline" onClick={handleShowMoreValues} disabled={isSelectionDisabled}>
                        Show More Values ({currentPage + 1} / {totalPages})
                    </Button>
                </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="customValueInput">Add a custom value not listed:</Label>
              <div className="flex gap-2">
                <Input
                  id="customValueInput"
                  placeholder="Type custom value"
                  value={customValueToAdd}
                  onChange={(e) => setCustomValueToAdd(e.target.value)}
                  onKeyDown={handleCustomValueInputKeyDown}
                  className="text-base flex-grow"
                  aria-label="Add a custom core value"
                  disabled={isSelectionDisabled}
                />
                <Button onClick={handleAddCustomValue} disabled={isSelectionDisabled || !customValueToAdd.trim()} variant="outline">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add
                </Button>
              </div>
            </div>
            {selectedValues.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2">Selected values ({selectedValues.length}/{MAX_SELECTED_VALUES}):</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedValues.map(val => (
                    <Badge key={val} variant="secondary" className="bg-secondary/80 text-secondary-foreground">
                      {val}
                      {!isSelectionDisabled && 
                        <button 
                            onClick={() => handleValueCardClick(val)} 
                            className="ml-1.5 text-secondary-foreground hover:text-destructive text-xs font-bold"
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
        
        <div className="pt-4 text-center">
          <Button 
            onClick={onGenerateReframedThought} 
            disabled={isProcessingFlip}
            size="lg"
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            {isProcessingFlip ? (
              <LoadingSpinner text="Generating..." />
            ) : (
              <>
                <Wand2 className="mr-2 h-5 w-5" />
                {flipResult ? "Re-generate Reframed Thought" : "Generate Reframed Thought"}
              </>
            )}
          </Button>
        </div>

        {isProcessingFlip && !flipResult && <LoadingSpinner text="AI is generating a reframed thought..." />}

        {flipResult && (
          <AiOutputCard title="Reframed Thought" icon={RotateCw} className="mt-6">
            <p className="text-lg font-semibold mb-2 whitespace-pre-wrap">{flipResult.reframedThought}</p>
            {flipResult.nextAction && ( 
                 <div>
                    <h4 className="font-semibold mt-4 mb-1 text-foreground/90">Initial AI Suggestion for Action:</h4>
                    <p className="text-sm whitespace-pre-wrap">{flipResult.nextAction}</p>
                </div>
            )}
          </AiOutputCard>
        )}
        {!flipResult && !isProcessingFlip && (
          <div className="text-center text-muted-foreground p-4 border border-dashed rounded-md">
            Select your values (optional) and then click "Generate ReframedThought" above to proceed.
          </div>
        )}
      </div>
    </div>
  );
}
