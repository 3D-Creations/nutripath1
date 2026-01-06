'use server';
/**
 * @fileOverview Generates a unique user avatar using AI.
 *
 * - `generateAvatar` - A function that generates an avatar image.
 * - `GenerateAvatarOutput` - The return type for the `generateAvatar` function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateAvatarOutputSchema = z.object({
  avatarDataUri: z
    .string()
    .describe(
      'The generated avatar image as a data URI, including MIME type and Base64 encoding.'
    ),
});
export type GenerateAvatarOutput = z.infer<typeof GenerateAvatarOutputSchema>;

export async function generateAvatar(): Promise<GenerateAvatarOutput> {
  return generateAvatarFlow();
}

const generateAvatarFlow = ai.defineFlow(
  {
    name: 'generateAvatarFlow',
    outputSchema: GenerateAvatarOutputSchema,
  },
  async () => {
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt:
        'Generate a unique and creative user avatar. The avatar should be a flat, vector-style illustration with a simple, clean design. It should be abstract and not represent any specific person or character. Use a vibrant and modern color palette. The background should be a solid, neutral color.',
      config: {
        // You can add more specific configurations here if needed
      },
    });
    
    if (!media.url) {
      throw new Error('Image generation failed to produce a URL.');
    }

    return { avatarDataUri: media.url };
  }
);
