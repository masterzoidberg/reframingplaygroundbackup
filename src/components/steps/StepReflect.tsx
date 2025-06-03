
"use client";

import type { EmotionalReflectionOutput, EditableBelief } from "@/types";
import AiOutputCard from "@/components/AiOutputCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Lightbulb, Edit, Save, Trash2, PlusCircle, X } from "lucide-react";
import { useState, useEffect } from "react";

interface StepReflectProps {
  reflectResult: EmotionalReflectionOutput;
  onUnderlyingRulesChange: (updatedRules: EditableBelief[]) => void;
}

export default function StepReflect({ reflectResult, onUnderlyingRulesChange }: StepReflectProps) {
  const [editingBeliefId, setEditingBeliefId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [localRules, setLocalRules] = useState<EditableBelief[]>([]);

  useEffect(() => {
    setLocalRules(reflectResult.underlyingRules);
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
    const newBelief: EditableBelief = { id: newId, text: "" };
    const updatedRules = [...localRules, newBelief];
    setLocalRules(updatedRules);
    // Optionally, immediately trigger edit for the new belief
    setEditingBeliefId(newId);
    setEditText("");
    // onUnderlyingRulesChange will be called when the new belief is saved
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
          You can edit or add to the identified rules/beliefs.
        </p>
      </div>
      <div className="space-y-6">
        <AiOutputCard title="Emotional Reflection" icon={Lightbulb}>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2 text-foreground/90">Identified Emotions:</h4>
              {reflectResult.emotions.length > 0 ? (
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
                <ul className="space-y-3">
                  {localRules.map((belief) => (
                    <li key={belief.id} className="text-sm p-2 border rounded-md bg-muted/30 hover:bg-muted/50 transition-colors group">
                      {editingBeliefId === belief.id ? (
                        <div className="space-y-2">
                          <Textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            rows={2}
                            className="bg-background"
                          />
                          <div className="flex gap-2 justify-end">
                            <Button size="sm" variant="ghost" onClick={handleCancelEdit}><X className="w-4 h-4 mr-1"/>Cancel</Button>
                            <Button size="sm" onClick={() => handleSave(belief.id)}><Save className="w-4 h-4 mr-1"/>Save</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-start gap-2">
                          <p className="flex-grow whitespace-pre-wrap py-1">{belief.text}</p>
                          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(belief)} aria-label="Edit belief">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(belief.id)} aria-label="Delete belief">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No specific underlying rules identified by the AI. You can add your own.</p>
              )}
              <Button variant="outline" size="sm" onClick={handleAddBelief} className="mt-3">
                <PlusCircle className="w-4 h-4 mr-2" /> Add New Belief
              </Button>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-foreground/90">AI Summary:</h4>
              <p className="text-sm whitespace-pre-wrap">{reflectResult.summary}</p>
            </div>
          </div>
        </AiOutputCard>
      </div>
    </div>
  );
}
