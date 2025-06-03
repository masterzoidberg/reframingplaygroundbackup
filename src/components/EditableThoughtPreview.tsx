
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit3 } from "lucide-react";

interface EditableThoughtPreviewProps {
  thought: string;
  onEdit: () => void;
  currentStep: number;
  isReadOnly?: boolean; // If true, edit button won't show
}

export default function EditableThoughtPreview({ thought, onEdit, currentStep, isReadOnly }: EditableThoughtPreviewProps) {
  if (!thought && currentStep > 1) { // Only show if there's a thought and we're past step 1
    return null;
  }
  if (currentStep === 1 && !thought) { // Don't show on step 1 if no thought yet
      return null;
  }


  return (
    <Card className="mb-6 shadow-sm bg-card/50 border-border/70">
      <CardHeader className="pb-2 pt-3 px-4">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-medium text-muted-foreground">Your Current Thought:</CardTitle>
          {currentStep > 1 && !isReadOnly && (
            <Button variant="outline" size="sm" onClick={onEdit} aria-label="Edit your thought">
              <Edit3 className="mr-2 h-4 w-4" /> Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0 pb-3 px-4">
        <p className="text-base text-foreground whitespace-pre-wrap italic">
          {thought || (currentStep === 1 ? "Enter your thought below..." : "No thought captured yet.")}
        </p>
      </CardContent>
    </Card>
  );
}
