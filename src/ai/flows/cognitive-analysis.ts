
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CognitiveAnalysisInputSchema = z.object({
  thought: z.string().describe('The thought to be analyzed for cognitive distortions.'),
});
export type CognitiveAnalysisInput = z.infer<typeof CognitiveAnalysisInputSchema>;

const CognitiveDistortionDetailSchema = z.object({
  name: z.string().describe("Name of the cognitive distortion, fallacy, or bias identified."),
  explanation: z.string().describe("Explanation of how it applies to the individual's thought.")
});
export type CognitiveDistortionDetail = z.infer<typeof CognitiveDistortionDetailSchema>;

const CognitiveAnalysisOutputSchema = z.object({
  summary: z.string().describe("A brief overall summary or introductory sentence for the analysis."),
  distortions: z.array(CognitiveDistortionDetailSchema)
    .describe("A list of identified cognitive distortions, fallacies, or biases with their explanations. If no specific distortions are found, this array can be empty."),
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
Analyze the following thought for cognitive distortions, logical fallacies, and biases.

Thought: {{{thought}}}

Provide a brief overall summary or introductory sentence for your analysis.
Then, for each distinct cognitive distortion, logical fallacy, or bias you identify, provide its name and a concise explanation of how it applies to the thought provided.
If no specific distortions are clearly identifiable, the distortions list can be empty, but still provide a general summary.

Refer to the person experiencing the thought as "the individual" or "this person," or by describing "the thought" itself, rather than using "the user."

Structure your response strictly as a JSON object with a 'summary' (string) and a 'distortions' (array of objects, where each object has 'name' and 'explanation' string fields).
Example of a distortion object: {"name": "Hindsight Bias", "explanation": "Judging past actions based on current knowledge of the outcome."}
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
    if (!output) {
      throw new Error("AI failed to generate an analysis for cognitive distortions.");
    }
    // Ensure distortions is an array, even if empty, as per schema
    return {
        summary: output.summary || "The AI analysis is being processed.",
        distortions: output.distortions || [] 
    };
  }
);
