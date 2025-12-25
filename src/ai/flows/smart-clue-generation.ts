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

const searchFootballerInfo = ai.defineTool(
  {
    name: 'searchFootballerInfo',
    description: 'Search for interesting facts about a footballer.',
    inputSchema: z.object({
      query: z.string().describe('The name of the footballer to search for.'),
    }),
    outputSchema: z.string(),
  },
  async (input) => {
    // In a real app, this would perform a web search.
    // For this prototype, we'll return a mock fact.
    return `The player is known for their iconic goal celebrations.`;
  }
);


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
  output: {schema: SmartClueOutputSchema},
  tools: [searchFootballerInfo],
  prompt: `You are an AI assistant designed to provide clues about a footballer.

  Based on the known statistics and the requested clue level, generate a helpful clue for the footballer: {{{footballerName}}}.

  Known Stats: {{{knownStats}}}
  Clue Level: {{{clueLevel}}}

  - For clue level 1, provide a vague hint about their play style or position.
  - For clue level 2, use the searchFootballerInfo tool to find an interesting fact.
  - For clue level 3, give a more direct clue about a famous team they played for or a major award they won.
  - For clue level 4 or higher, you can generate a visual clue. Generate an image of the footballer's national team jersey, but without the name or number. Set isVisualClue to true. If you generate a visual clue, you MUST also set the visualClueDataUri. For the textual clue field, briefly describe the image.

  The output should be structured as follows:
  - If you generate a visual clue, set isVisualClue to true and provide the image data URI in visualClueDataUri.
  - If the clue is textual, set isVisualClue to false and provide the clue in the 'clue' field.
  `,
});

const smartClueGenerationFlow = ai.defineFlow(
  {
    name: 'smartClueGenerationFlow',
    inputSchema: SmartClueInputSchema,
    outputSchema: SmartClueOutputSchema,
  },
  async input => {
    if (input.clueLevel < 4) {
        const {output} = await smartCluePrompt(input);
        return output!;
    }
    
    // For visual clues, we generate an image
    const llmResponse = await smartCluePrompt(input);
    const generationRequest = llmResponse.toolRequest('generateImage');

    if (generationRequest) {
      const { media } = await ai.generate({
        model: 'googleai/imagen-4.0-fast-generate-001',
        prompt: generationRequest.input.prompt,
      });

      generationRequest.resolve({
        media: {
          url: media.url!,
          contentType: media.contentType
        }
      });
      
      const finalResponse = await llmResponse.continue();
      return finalResponse.output!;
    }

    return llmResponse.output!;
  }
);
