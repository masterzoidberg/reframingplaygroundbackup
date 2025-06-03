
"use client";

import type { EmotionalReflectionOutput, EditableBelief } from "@/types";
import AiOutputCard from "@/components/AiOutputCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Lightbulb, Edit, Save, Trash2, PlusCircle, X, Star, Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface StepReflectProps {
  reflectResult: EmotionalReflectionOutput;
  onUnderlyingRulesChange: (updatedRules: EditableBelief[]) => void;
  onBeliefRatingChange: (beliefId: string, rating: number) => void;
}

export default function StepReflect({ reflectResult, onUnderlyingRulesChange, onBeliefRatingChange }: StepReflectProps) {
  const [editingBeliefId, setEditingBeliefId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [localRules, setLocalRules] = useState<EditableBelief[]>([]);
  const [showAiSummary, setShowAiSummary] = useState(false);

  useEffect(() => {
    setLocalRules(reflectResult.underlyingRules || []);
  }, [reflectResult.underlyingRules]);

  const handleEdit = (belief: EditableBelief) => {
    setEditingBeliefId(belief.id);
    setEditText(belief.text);
  };

  const handleSave = (id: string) => {
    const updatedRules = localRules.map(rule =>
      rule.id === id ? { ...rule, text: editText } : rule
    );
    setLocalRules(updatedRules);
    onUnderlyingRulesChange(updatedRules);
    setEditingBeliefId(null);
    setEditText("");
  };

  const handleCancelEdit = () => {
    setEditingBeliefId(null);
    setEditText("");
  };

  const handleDelete = (id: string) => {
    const updatedRules = localRules.filter(rule => rule.id !== id);
    setLocalRules(updatedRules);
    onUnderlyingRulesChange(updatedRules);
  };

  const handleAddBelief = () => {
    const newId = `custom-belief-${Date.now()}`;
    const newBelief: EditableBelief = { id: newId, text: "", rating: 0 }; // Initialize with rating 0 or undefined
    const updatedRules = [...localRules, newBelief];
    setLocalRules(updatedRules);
    setEditingBeliefId(newId); // Immediately open for editing
    setEditText("");
    // onUnderlyingRulesChange will be called when the new belief is saved
  };

  const handleRating = (beliefId: string, rating: number) => {
    const updatedRules = localRules.map(rule =>
      rule.id === beliefId ? { ...rule, rating } : rule
    );
    setLocalRules(updatedRules);
    onBeliefRatingChange(beliefId, rating); // Propagate to parent
  };

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-semibold text-primary">
          <Lightbulb className="w-7 h-7" />
          Step 2: Reflect on Emotions & Rules
        </h2>
        <p className="text-muted-foreground">
          The AI has analyzed the emotions and underlying rules in your thought.
          Rate how much each rule/belief resonates with you, edit them, or add your own.
        </p>
      </div>
      <div className="space-y-6">
        <AiOutputCard title="Emotional Insights" icon={Lightbulb}>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2 text-foreground/90">Identified Emotions:</h4>
              {reflectResult.emotions && reflectResult.emotions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {reflectResult.emotions.map((emotion, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {emotion}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No specific emotions identified.</p>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold mb-2 text-foreground/90">Underlying Rules/Beliefs:</h4>
              {localRules.length > 0 ? (
                <div className="space-y-3">
                  {localRules.map((belief) => (
                    <Card key={belief.id} className="bg-card/70 shadow-sm">
                      <CardContent className="pt-4">
                        {editingBeliefId === belief.id ? (
                          <div className="space-y-2">
                            <Textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              rows={2}
                              className="bg-background text-sm"
                              aria-label="Edit belief text"
                            />
                            <div className="flex gap-2 justify-end">
                              <Button size="sm" variant="ghost" onClick={handleCancelEdit}><X className="w-4 h-4 mr-1"/>Cancel</Button>
                              <Button size="sm" onClick={() => handleSave(belief.id)}><Save className="w-4 h-4 mr-1"/>Save</Button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm whitespace-pre-wrap py-1">{belief.text || <span className="italic text-muted-foreground">Describe the belief...</span>}</p>
                        )}
                      </CardContent>
                      <CardFooter className="flex flex-col sm:flex-row justify-between items-center pt-2 pb-3 px-4 gap-2">
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Button
                              key={star}
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 p-0"
                              onClick={() => handleRating(belief.id, star)}
                              aria-label={`Rate ${star} out of 5`}
                              disabled={editingBeliefId === belief.id}
                            >
                              <Star
                                className={cn(
                                  "w-5 h-5",
                                  (belief.rating || 0) >= star ? "fill-accent text-accent" : "text-muted-foreground hover:text-accent"
                                )}
                              />
                            </Button>
                          ))}
                        </div>
                        {editingBeliefId !== belief.id && (
                           <div className="flex gap-1.5">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(belief)} aria-label="Edit belief">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(belief.id)} aria-label="Delete belief">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No specific underlying rules identified by the AI. You can add your own.</p>
              )}
              <Button variant="outline" size="sm" onClick={handleAddBelief} className="mt-4">
                <PlusCircle className="w-4 h-4 mr-2" /> Add New Belief/Rule
              </Button>
            </div>

            {reflectResult.summary && (
              <div className="mt-4 pt-4 border-t">
                 <Button variant="outline" size="sm" onClick={() => setShowAiSummary(!showAiSummary)} className="mb-2">
                  {showAiSummary ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                  {showAiSummary ? "Hide" : "View"} AI Reflection Summary
                </Button>
                {showAiSummary && (
                  <>
                    <h4 className="font-semibold mb-1 text-foreground/90">AI Reflection Summary:</h4>
                    <p className="text-sm whitespace-pre-wrap p-3 bg-muted/30 rounded-md">{reflectResult.summary}</p>
                  </>
                )}
              </div>
            )}
          </div>
        </AiOutputCard>
      </div>
    </div>
  );
}
