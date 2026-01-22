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


const textCluePrompt = ai.definePrompt({
    name: 'textCluePrompt',
    input: { schema: z.object({ footballerName: z.string(), knownStats: z.string(), clueLevel: z.number() }) },
    output: { schema: z.string() }, // Just output the clue text
    prompt: `You are a football trivia expert. Generate a clue for the footballer {{{footballerName}}}.
    Known stats: {{{knownStats}}}.
    Clue level is {{{clueLevel}}}.
    - Level 1: Give a vague hint about their play style or position.
    - Level 2: Give an interesting but not too obvious fact about their career.
    - Level 3: Give a more direct clue about a famous team they played for or a major award.
    Do not reveal the player's name in the clue.`
});

const visualCluePrompt = ai.definePrompt({
    name: 'visualCluePrompt',
    input: { schema: z.object({ footballerName: z.string() }) },
    output: { schema: z.string() }, // Just output the image prompt
    prompt: `Generate a detailed prompt for an image generation model to create a minimalist, clean design of the national team football jersey of {{{footballerName}}}. The jersey should be shown flat, without a player wearing it. Do not include any text, names, or numbers on the jersey itself. Just the jersey design and colors.`
});


const smartClueGenerationFlow = ai.defineFlow(
  {
    name: 'smartClueGenerationFlow',
    inputSchema: SmartClueInputSchema,
    outputSchema: SmartClueOutputSchema,
  },
  async (input): Promise<SmartClueOutput> => {
    if (input.clueLevel >= 4) {
      // Generate visual clue
      const { output: imagePrompt } = await visualCluePrompt({ footballerName: input.footballerName });

      if (!imagePrompt) {
        throw new Error("Failed to generate an image prompt.");
      }

      const { media } = await ai.generate({
        model: 'googleai/imagen-4.0-fast-generate-001',
        prompt: imagePrompt,
      });

      if (media?.url) {
        return {
          clue: "A visual clue: this player's national team jersey.", // Static description
          isVisualClue: true,
          visualClueDataUri: media.url,
        };
      } else {
        // Fallback to text if image generation fails
        const { output: fallbackClue } = await textCluePrompt({ ...input, clueLevel: 3 }); // Use level 3 as fallback
        return {
          clue: fallbackClue || "This player has won the Champions League.", // Ultimate fallback
          isVisualClue: false,
        };
      }
    } else {
      // Generate text clue
      const { output: textClue } = await textCluePrompt(input);
      if (!textClue) {
        throw new Error("Failed to generate a text clue.");
      }
      return {
        clue: textClue,
        isVisualClue: false,
      };
    }
  }
);
