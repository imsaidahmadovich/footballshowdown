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
  footballerName: z
    .string()
    .describe('The name of the footballer to generate a clue for.'),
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
  output: {
    schema: z.object({
      clueText: z.string().describe("The generated textual clue."),
      isVisual: z.boolean().describe("Whether a visual clue should be generated."),
      imagePrompt: z.string().optional().describe("If isVisual is true, this is the prompt for the image generation model."),
    })
  },
  prompt: `You are an AI assistant for a football trivia game. Your task is to generate clues about a footballer.

  Footballer: {{{footballerName}}}
  Known Stats: {{{knownStats}}}
  Clue Level: {{{clueLevel}}}

  - If clue level is 1: Provide a vague hint about their play style or position. Set isVisual to false.
  - If clue level is 2: Provide an interesting fact about their career or personal life. Set isVisual to false.
  - If clue level is 3: Give a more direct clue about a famous team they played for or a major award they won. Set isVisual to false.
  - If clue level is 4 or higher: You will generate a visual clue. 
    - Set isVisual to true. 
    - For clueText, write a short description like "A visual clue: this player's national team jersey."
    - For imagePrompt, create a detailed prompt for an image generation model to create a minimalist, clean design of the national team football jersey of {{{footballerName}}}. The jersey should be shown flat, without a player wearing it. Do not include any text, names, or numbers on the jersey itself. Just the jersey design and colors.
  `,
});


const smartClueGenerationFlow = ai.defineFlow(
  {
    name: 'smartClueGenerationFlow',
    inputSchema: SmartClueInputSchema,
    outputSchema: SmartClueOutputSchema,
  },
  async (input): Promise<SmartClueOutput> => {
    // Call the single, unified prompt
    const { output: promptResponse } = await smartCluePrompt(input);

    if (!promptResponse) {
      throw new Error("Failed to get a response from the clue prompt.");
    }
    
    if (promptResponse.isVisual && promptResponse.imagePrompt) {
      // Generate the image
      const { media } = await ai.generate({
        model: 'googleai/imagen-4.0-fast-generate-001',
        prompt: promptResponse.imagePrompt,
      });

      if (media && media.url) {
        return {
          clue: promptResponse.clueText,
          isVisualClue: true,
          visualClueDataUri: media.url,
        };
      } else {
        // Fallback to text if image generation fails
        return {
          clue: `Visual clue generation failed. Here's a text hint instead: This player is from a country known for its passionate football fans and has won multiple domestic league titles.`,
          isVisualClue: false,
        };
      }
    } else {
      // It's a text clue
      return {
        clue: promptResponse.clueText,
        isVisualClue: false,
      };
    }
  }
);
