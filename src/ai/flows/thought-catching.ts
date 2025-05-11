// This is a server-side file.
'use server';

/**
 * @fileOverview Extracts the core thought from user-submitted text.
 *
 * - catchThought - A function that handles the thought extraction process.
 * - CatchThoughtInput - The input type for the catchThought function.
 * - CatchThoughtOutput - The return type for the catchThought function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CatchThoughtInputSchema = z.object({
  text: z.string().describe('The user-submitted thought.'),
});

export type CatchThoughtInput = z.infer<typeof CatchThoughtInputSchema>;

const CatchThoughtOutputSchema = z.object({
  summary: z.string().describe('A short summary of the core thought.'),
});

export type CatchThoughtOutput = z.infer<typeof CatchThoughtOutputSchema>;

export async function catchThought(input: CatchThoughtInput): Promise<CatchThoughtOutput> {
  return catchThoughtFlow(input);
}

const catchThoughtPrompt = ai.definePrompt({
  name: 'catchThoughtPrompt',
  input: {schema: CatchThoughtInputSchema},
  output: {schema: CatchThoughtOutputSchema},
  prompt: `Summarize the core thought or self-judgment expressed in the following text:\n\n{{text}}`,
});

const catchThoughtFlow = ai.defineFlow(
  {
    name: 'catchThoughtFlow',
    inputSchema: CatchThoughtInputSchema,
    outputSchema: CatchThoughtOutputSchema,
  },
  async input => {
    const {output} = await catchThoughtPrompt(input);
    return output!;
  }
);
