'use server';

/**
 * @fileOverview Reframes a user's thought into a values-aligned version using AI.
 *
 * - reframeThought - A function that handles the thought reframing process.
 * - ReframeThoughtInput - The input type for the reframeThought function.
 * - ReframeThoughtOutput - The return type for the reframeThought function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReframeThoughtInputSchema = z.object({
  originalThought: z
    .string()
    .describe('The original thought or statement provided by the user.'),
  userValues: z
    .string()
    .describe('A comma separated list of the users personal values.'),
  catchSummary: z
    .string()
    .describe('Summary of the original thought or self-judgment.'),
  reflectSummary: z
    .string()
    .describe('Summary of the emotions, tone, and internal rules.'),
  analyzeSummary: z
    .string()
    .describe('Summary of cognitive distortion, fusion, and values conflict.'),
});
export type ReframeThoughtInput = z.infer<typeof ReframeThoughtInputSchema>;

const ReframeThoughtOutputSchema = z.object({
  reframedThought: z
    .string()
    .describe(
      'A reframed version of the original thought, aligned with the user\'s values.'
    ),
  nextAction: z
    .string()
    .describe(
      'A suggested next action or anchor behavior based on the reframed thought.'
    ),
});
export type ReframeThoughtOutput = z.infer<typeof ReframeThoughtOutputSchema>;

export async function reframeThought(input: ReframeThoughtInput): Promise<ReframeThoughtOutput> {
  return reframeThoughtFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reframeThoughtPrompt',
  input: {schema: ReframeThoughtInputSchema},
  output: {schema: ReframeThoughtOutputSchema},
  prompt: `You are an AI assistant specializing in cognitive reframing.

  The user has provided the following information:

  Original Thought: {{{originalThought}}}
  User Values: {{{userValues}}}
  Catch Summary: {{{catchSummary}}}
  Reflect Summary: {{{reflectSummary}}}
  Analyze Summary: {{{analyzeSummary}}}

  Based on this information, reframe the original thought into a more constructive and values-aligned perspective.
  Suggest a grounded next action or anchor behavior that the user can take based on the reframed thought.

  REFRAMED THOUGHT: (Provide the reframed thought here)
  NEXT ACTION: (Suggest a specific, actionable next step here)
  `,
});

const reframeThoughtFlow = ai.defineFlow(
  {
    name: 'reframeThoughtFlow',
    inputSchema: ReframeThoughtInputSchema,
    outputSchema: ReframeThoughtOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
