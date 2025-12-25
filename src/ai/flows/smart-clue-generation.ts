'use server';

/**
 * @fileOverview A flow that provides increasingly detailed clues about a footballer.
 *
 * - generateSmartClue - A function that generates a clue about a footballer based on available information.
 * - SmartClueInput - The input type for the generateSmartClue function.
 * - SmartClueOutput - The return type for the generateSmartClue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartClueInputSchema = z.object({
  knownStats: z
    .string()
    .describe('Known statistics about the footballer, such as weight, height, career goals, club.'),
  clueLevel: z
    .number()
    .describe('The level of clue to provide, with higher numbers indicating more detailed clues.'),
});
export type SmartClueInput = z.infer<typeof SmartClueInputSchema>;

const SmartClueOutputSchema = z.object({
  clue: z.string().describe('A clue about the footballer.'),
  isVisualClue: z
    .boolean()
    .describe('Whether the clue is visual (e.g., silhouette) or textual.'),
  visualClueDataUri: z
    .string()
    .optional()
    .describe(
      'If the clue is visual, this is the data URI of the image. Should be a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type SmartClueOutput = z.infer<typeof SmartClueOutputSchema>;

export async function generateSmartClue(input: SmartClueInput): Promise<SmartClueOutput> {
  return smartClueGenerationFlow(input);
}

const smartCluePrompt = ai.definePrompt({
  name: 'smartCluePrompt',
  input: {schema: SmartClueInputSchema},
  output: {schema: SmartClueOutputSchema},
  prompt: `You are an AI assistant designed to provide clues about footballers.

  Based on the known statistics and the requested clue level, generate a helpful clue.

  Known Stats: {{{knownStats}}}
  Clue Level: {{{clueLevel}}}

  The clue should be appropriate for the clue level. Higher clue levels should reveal more information.

  The output should be structured as follows:
  - If the clue is a silhouette, set isVisualClue to true and provide the image data URI in visualClueDataUri. Keep in mind that you cannot directly generate an image and you must generate a url for an already generated image.
  - If the clue is textual, set isVisualClue to false and provide the clue in the clue field.
  `,
});

const smartClueGenerationFlow = ai.defineFlow(
  {
    name: 'smartClueGenerationFlow',
    inputSchema: SmartClueInputSchema,
    outputSchema: SmartClueOutputSchema,
  },
  async input => {
    const {output} = await smartCluePrompt(input);
    return output!;
  }
);
