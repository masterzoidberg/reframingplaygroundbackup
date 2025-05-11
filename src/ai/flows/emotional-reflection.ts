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

const EmotionalReflectionInputSchema = z.object({
  thought: z.string().describe('The user-submitted thought to reflect on.'),
});
export type EmotionalReflectionInput = z.infer<typeof EmotionalReflectionInputSchema>;

const EmotionalReflectionOutputSchema = z.object({
  emotions: z.array(
    z.string().describe('Identified emotions associated with the thought.')
  ).describe('A list of emotions identified in the user thought.'),
  underlyingRules: z.array(
    z.string().describe('Underlying rules or beliefs implied in the thought.')
  ).describe('A list of underlying rules or beliefs detected in the thought.'),
  summary: z.string().describe('A summary of the emotional reflection analysis.'),
});
export type EmotionalReflectionOutput = z.infer<typeof EmotionalReflectionOutputSchema>;

export async function emotionalReflection(input: EmotionalReflectionInput): Promise<EmotionalReflectionOutput> {
  return emotionalReflectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'emotionalReflectionPrompt',
  input: {schema: EmotionalReflectionInputSchema},
  output: {schema: EmotionalReflectionOutputSchema},
  prompt: `You are a helpful AI assistant for therapists, skilled at analyzing thoughts to identify emotions and underlying rules.

  Analyze the following thought:
  {{thought}}

  Identify the emotions present in the thought and list any underlying rules or beliefs that are implied. Provide a short summary of your analysis.

  Output should be structured as a JSON object with 'emotions', 'underlyingRules', and 'summary' fields.
  `,
});

const emotionalReflectionFlow = ai.defineFlow(
  {
    name: 'emotionalReflectionFlow',
    inputSchema: EmotionalReflectionInputSchema,
    outputSchema: EmotionalReflectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
