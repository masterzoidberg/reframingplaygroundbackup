// This is an AI-powered mental health tool for therapists and solo users.
// The project is called Reframing Playground and the core logic follows a five-step CRAFT model for thought restructuring.
// This flow analyzes a user's thought for cognitive distortions using AI to identify potential logical fallacies and biases.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CognitiveAnalysisInputSchema = z.object({
  thought: z.string().describe('The thought to be analyzed for cognitive distortions.'),
});
export type CognitiveAnalysisInput = z.infer<typeof CognitiveAnalysisInputSchema>;

const CognitiveAnalysisOutputSchema = z.object({
  analysis: z.string().describe('The analysis of the thought, identifying potential cognitive distortions, logical fallacies, and biases.'),
});
export type CognitiveAnalysisOutput = z.infer<typeof CognitiveAnalysisOutputSchema>;

export async function analyzeCognitiveDistortions(input: CognitiveAnalysisInput): Promise<CognitiveAnalysisOutput> {
  return cognitiveAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cognitiveAnalysisPrompt',
  input: {schema: CognitiveAnalysisInputSchema},
  output: {schema: CognitiveAnalysisOutputSchema},
  prompt: `You are an AI Cognitive Behavioral Therapist specializing in identifying cognitive distortions.

  Analyze the following thought for cognitive distortions, logical fallacies, and biases. Provide a detailed analysis.

  Thought: {{{thought}}}

  Analyze:
  `,
});

const cognitiveAnalysisFlow = ai.defineFlow(
  {
    name: 'cognitiveAnalysisFlow',
    inputSchema: CognitiveAnalysisInputSchema,
    outputSchema: CognitiveAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
