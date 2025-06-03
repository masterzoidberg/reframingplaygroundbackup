
'use server';

/**
 * @fileOverview AI-driven insights into user's emotions and underlying rules.
 *
 * - emotionalReflection - A function that handles the emotional reflection process.
 * - EmotionalReflectionInput - The input type for the emotionalReflection function.
 * - EmotionalReflectionOutput - The return type for the emotionalReflection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { EditableBelief } from '@/types';


const EmotionalReflectionInputSchema = z.object({
  thought: z.string().describe('The user-submitted thought to reflect on.'),
});
export type EmotionalReflectionInput = z.infer<typeof EmotionalReflectionInputSchema>;

// AI will still output strings for underlyingRules, flow will map to EditableBelief
const AIOutputSchema = z.object({
  emotions: z.array(
    z.string().describe('Identified emotions associated with the thought.')
  ).describe('A list of emotions identified in the user thought.'),
  underlyingRules: z.array(
    z.string().describe('Underlying rules or beliefs implied in the thought.')
  ).describe('A list of underlying rules or beliefs detected in the thought (as strings).'),
  summary: z.string().describe('A summary of the emotional reflection analysis.'),
});

// Final output type expected by the application
const EmotionalReflectionOutputSchema = z.object({
    emotions: z.array(z.string()),
    underlyingRules: z.array(
        z.object({
            id: z.string(),
            text: z.string(),
        })
    ),
    summary: z.string(),
});

export type EmotionalReflectionOutput = z.infer<typeof EmotionalReflectionOutputSchema>;


export async function emotionalReflection(input: EmotionalReflectionInput): Promise<EmotionalReflectionOutput> {
  return emotionalReflectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'emotionalReflectionPrompt',
  input: {schema: EmotionalReflectionInputSchema},
  output: {schema: AIOutputSchema}, // AI outputs strings for rules
  prompt: `You are a helpful AI assistant for therapists, skilled at analyzing thoughts to identify emotions and underlying rules.

  Analyze the following thought:
  {{thought}}

  Identify the emotions present in the thought and list any underlying rules or beliefs that are implied. Provide a short summary of your analysis.

  Output should be structured as a JSON object with 'emotions' (array of strings), 'underlyingRules' (array of strings), and 'summary' (string) fields.
  `,
});

const emotionalReflectionFlow = ai.defineFlow(
  {
    name: 'emotionalReflectionFlow',
    inputSchema: EmotionalReflectionInputSchema,
    outputSchema: EmotionalReflectionOutputSchema, // Flow returns EditableBelief[]
  },
  async input => {
    const {output: aiOutput} = await prompt(input);
    if (!aiOutput) {
        throw new Error("AI failed to generate an emotional reflection.");
    }

    // Map string rules from AI to EditableBelief objects
    const editableRules: EditableBelief[] = aiOutput.underlyingRules.map((ruleText, index) => ({
      id: `belief-${Date.now()}-${index}`, // Simple unique ID
      text: ruleText,
    }));

    return {
      emotions: aiOutput.emotions,
      underlyingRules: editableRules,
      summary: aiOutput.summary,
    };
  }
);
