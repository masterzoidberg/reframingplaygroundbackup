// This is an action that the user can take based on the reframed thought.
// It is used to help the user apply the new perspective in a practical way.
// - suggestAction - A function that suggests an action based on the reframed thought.
// - SuggestActionInput - The input type for the suggestAction function.
// - SuggestActionOutput - The return type for the suggestAction function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestActionInputSchema = z.object({
  reframedThought: z.string().describe('The reframed thought.'),
});
export type SuggestActionInput = z.infer<typeof SuggestActionInputSchema>;

const SuggestActionOutputSchema = z.object({
  action: z.string().describe('The suggested action based on the reframed thought.'),
});
export type SuggestActionOutput = z.infer<typeof SuggestActionOutputSchema>;

export async function suggestAction(input: SuggestActionInput): Promise<SuggestActionOutput> {
  return suggestActionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestActionPrompt',
  input: {schema: SuggestActionInputSchema},
  output: {schema: SuggestActionOutputSchema},
  prompt: `Given the reframed thought: {{{reframedThought}}}, what is one grounded next action or anchor behavior the user can take?`,
});

const suggestActionFlow = ai.defineFlow(
  {
    name: 'suggestActionFlow',
    inputSchema: SuggestActionInputSchema,
    outputSchema: SuggestActionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
