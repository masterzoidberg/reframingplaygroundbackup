
"use client";

import type { ReframingState, SuggestActionOutput } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, ListChecks, MessageSquareText, BrainCircuit, Sparkles, Target, Palette } from "lucide-react";

interface ReframingSummaryProps {
  state: ReframingState;
  onDownload: () => void;
  onOpenInNewTab: () => void;
}

export default function ReframingSummary({ state, onDownload, onOpenInNewTab }: ReframingSummaryProps) {
  const {
    userInputThought,
    catchResult,
    reflectResult,
    analyzeResult,
    userValues,
    flipResult,
    tryResult,
  } = state;

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center text-primary">
            Your Reframing Journey Summary
          </CardTitle>
          <CardDescription className="text-center text-muted-foreground">
            A complete overview of your thought restructuring process.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {userInputThought && (
            <section>
              <h3 className="flex items-center gap-2 text-xl font-semibold mb-2 text-accent-foreground"><MessageSquareText className="w-5 h-5 text-accent"/>Original Thought</h3>
              <p className="italic whitespace-pre-wrap p-3 bg-muted/50 rounded-md">{userInputThought}</p>
            </section>
          )}

          {catchResult && (
            <section>
              <h3 className="flex items-center gap-2 text-xl font-semibold mb-2 text-accent-foreground"><ListChecks className="w-5 h-5 text-accent"/>Caught Thought Summary</h3>
              <p className="whitespace-pre-wrap p-3 bg-muted/50 rounded-md">{catchResult.summary}</p>
            </section>
          )}

          {reflectResult && (
            <section>
              <h3 className="flex items-center gap-2 text-xl font-semibold mb-2 text-accent-foreground"><Sparkles className="w-5 h-5 text-accent"/>Emotional Reflection</h3>
              <div className="p-3 bg-muted/50 rounded-md space-y-2">
                {reflectResult.emotions?.length > 0 && (
                  <div>
                    <strong>Identified Emotions:</strong>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {reflectResult.emotions.map((emotion, idx) => (
                        <Badge key={idx} variant="secondary">{emotion}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {reflectResult.underlyingRules?.length > 0 && (
                  <div>
                    <strong>Underlying Rules/Beliefs:</strong>
                    <ul className="list-disc list-inside ml-4 mt-1">
                      {reflectResult.underlyingRules.map((rule, idx) => (
                        <li key={idx}>{rule}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {reflectResult.summary && (
                  <div>
                    <strong>AI Summary:</strong>
                    <p className="whitespace-pre-wrap mt-1">{reflectResult.summary}</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {analyzeResult && (
            <section>
              <h3 className="flex items-center gap-2 text-xl font-semibold mb-2 text-accent-foreground"><BrainCircuit className="w-5 h-5 text-accent"/>Cognitive Analysis</h3>
              <div className="p-3 bg-muted/50 rounded-md space-y-2">
                {analyzeResult.summary && <p className="whitespace-pre-wrap">{analyzeResult.summary}</p>}
                {analyzeResult.distortions?.length > 0 && (
                  <div>
                    <strong>Identified Distortions:</strong>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      {analyzeResult.distortions.map((distortion, idx) => (
                        <li key={idx}>
                          <strong>{distortion.name}:</strong> {distortion.explanation}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}
          
          <section>
            <h3 className="flex items-center gap-2 text-xl font-semibold mb-2 text-accent-foreground"><Palette className="w-5 h-5 text-accent"/>Your Core Values</h3>
            <div className="p-3 bg-muted/50 rounded-md">
            {userValues && userValues.trim() !== "" ? (
                <div className="flex flex-wrap gap-1">
                {userValues.split(',').map((value, idx) => (
                    <Badge key={idx} variant="default" className="bg-primary/80 text-primary-foreground">{value.trim()}</Badge>
                ))}
                </div>
            ) : (
                <p className="italic text-muted-foreground">General positive principles were considered.</p>
            )}
            </div>
          </section>

          {flipResult && (
            <section>
              <h3 className="flex items-center gap-2 text-xl font-semibold mb-2 text-accent-foreground"><Sparkles className="w-5 h-5 text-accent"/>Reframed Thought</h3>
              <p className="font-semibold text-lg whitespace-pre-wrap p-3 bg-primary/10 text-primary rounded-md">{flipResult.reframedThought}</p>
            </section>
          )}
          
          {tryResult && tryResult.actions && tryResult.actions.length > 0 && (
            <section>
              <h3 className="flex items-center gap-2 text-xl font-semibold mb-2 text-accent-foreground"><Target className="w-5 h-5 text-accent"/>Suggested Actions</h3>
              <div className="p-3 bg-secondary/20 text-secondary rounded-md"> {/* Changed background and text for better contrast */}
                <ul className="list-disc list-inside space-y-1">
                  {tryResult.actions.map((action, idx) => (
                    <li key={idx} className="whitespace-pre-wrap">{action}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-6">
            <Button onClick={onDownload} variant="outline">
              <Download className="mr-2 h-4 w-4" /> Download as HTML
            </Button>
            <Button onClick={onOpenInNewTab} variant="outline">
              <ExternalLink className="mr-2 h-4 w-4" /> Open in New Tab
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
