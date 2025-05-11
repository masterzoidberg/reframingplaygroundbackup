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
      'A reframed version of the original thought, aligned with the user\'s values. This should be a non-empty, constructive statement.'
    ),
  nextAction: z
    .string()
    .describe(
      'A suggested grounded next action or anchor behavior based on the reframed thought. This should be a specific, actionable step.'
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
  prompt: `You are an AI assistant specializing in cognitive reframing using the CRAFT model.
The user has provided the following information related to their thought process:

Original Thought: {{{originalThought}}}
User's Personal Values: {{{userValues}}}
Summary of the "Catch" step (core thought/judgment): {{{catchSummary}}}
Summary of the "Reflect" step (emotions, tone, internal rules): {{{reflectSummary}}}
Summary of the "Analyze" step (cognitive distortions, fusion, values conflict): {{{analyzeSummary}}}

Based on all this information, your task is to perform the "Flip" step:
1.  Create a 'reframedThought': Reframe the original thought into a more constructive, balanced, and values-aligned perspective. This reframed thought should be a clear, positive, or neutral statement that the user can adopt. It must be a non-empty string.
2.  Suggest a 'nextAction': Propose one concrete, grounded next action or anchor behavior that the user can take. This action should be directly related to applying or reinforcing the newly reframed thought. It must be a specific and actionable step, also a non-empty string.

Please ensure your output strictly adheres to the JSON schema defined for 'reframedThought' and 'nextAction'.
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
    // Ensure that the output fields are non-empty strings,
    // as this is crucial for subsequent steps.
    if (!output?.reframedThought || !output?.nextAction) {
        // Fallback or error handling if core fields are missing,
        // though the model should adhere to the schema and descriptions.
        // For now, we'll rely on the schema and prompt to enforce this.
        // If issues persist, explicit checks and fallbacks might be needed here.
        if (!output) {
            throw new Error("AI failed to generate an output for reframing the thought.");
        }
        return {
            reframedThought: output.reframedThought || "Could not generate a reframed thought at this time.",
            nextAction: output.nextAction || "Could not suggest an action at this time."
        };
    }
    return output;
  }
);

