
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
  actions: z.array(z.string().min(1))
    .length(10)
    .describe('A list of exactly 10 suggested actions based on the reframed thought. Each action must be a non-empty string.'),
});
export type SuggestActionOutput = z.infer<typeof SuggestActionOutputSchema>;

export async function suggestAction(input: SuggestActionInput): Promise<SuggestActionOutput> {
  return suggestActionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestActionPrompt',
  input: {schema: SuggestActionInputSchema},
  output: {schema: SuggestActionOutputSchema},
  prompt: `Given the reframed thought: {{{reframedThought}}}, suggest a list of exactly 10 grounded next actions or anchor behaviors the user can take.
These actions should be diverse and practical. Here are some examples of the types of actions to consider:
- Practice the new thought: e.g., Repeat the reframed thought in similar situations.
- Challenge your initial belief: e.g., Question the evidence for your original thought and see if it holds up.
- Positive reframing: e.g., Look for benefits or upsides in challenging situations that you might have missed.
- Use journaling or mindfulness: e.g., Journal about the reframed thoughts and their impact, or practice mindfulness to observe your thoughts without judgment.
- Create a personal mantra: e.g., Develop a positive affirmation that you can repeat when facing difficult situations.

Ensure each of the 10 actions is a clear, concise, and non-empty statement.
Return the output as a JSON object with a single key "actions" which is an array of 10 strings.
`,
});

const suggestActionFlow = ai.defineFlow(
  {
    name: 'suggestActionFlow',
    inputSchema: SuggestActionInputSchema,
    outputSchema: SuggestActionOutputSchema,
  },
  async input => {
    const response = await prompt(input);
    if (!response.output || !response.output.actions || response.output.actions.length !== 10) {
      const errorMsg = "The AI failed to suggest a valid list of 10 actions. The response was empty, not in the expected format, or did not contain 10 actions.";
      // console.error("AI did not return a valid action list for suggestActionFlow:", response?.output); 
      // Fallback to a generic list of actions if AI fails
      return {
        actions: [
          "Take a moment to breathe deeply.",
          "Reflect on one small positive aspect of today.",
          "Consider one way this new perspective can be applied.",
          "Write down the reframed thought.",
          "Share the reframed thought with a trusted friend (optional).",
          "Identify one small step related to the reframed thought.",
          "Practice self-compassion regarding the original thought.",
          "Notice how the reframed thought feels in your body.",
          "Recall a time you successfully navigated a similar feeling.",
          "Set an intention to approach one situation today with this new perspective."
        ]
      };
    }
    return response.output;
  }
);
