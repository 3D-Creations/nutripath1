'use server';

/**
 * @fileOverview Provides personalized dietary recommendations based on user's logged food intake, nutritional needs, and historical patterns.
 *
 * - `getDietaryRecommendations` - A function that generates personalized dietary recommendations.
 * - `DietaryRecommendationsInput` - The input type for the `getDietaryRecommendations` function.
 * - `DietaryRecommendationsOutput` - The return type for the `getDietaryRecommendations` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DietaryRecommendationsInputSchema = z.object({
  foodIntakeLog: z
    .string()
    .describe(
      'A detailed log of the user’s daily food intake, including food items, quantities, and preparation methods.'
    ),
  nutritionalNeeds: z
    .string()
    .describe(
      'Information about the user’s specific nutritional needs, dietary preferences, goals, and restrictions.'
    ),
  historicalPatterns: z
    .string()
    .describe(
      'A summary of the user’s historical eating patterns, including trends and habits over time.'
    ),
});
export type DietaryRecommendationsInput = z.infer<typeof DietaryRecommendationsInputSchema>;

const DietaryRecommendationsOutputSchema = z.object({
  recommendations: z
    .string()
    .describe(
      'Tailored dietary suggestions, recommending foods to eat or avoid to optimize health, based on the user’s logged food intake, nutritional needs, and historical patterns.'
    ),
});
export type DietaryRecommendationsOutput = z.infer<typeof DietaryRecommendationsOutputSchema>;

export async function getDietaryRecommendations(
  input: DietaryRecommendationsInput
): Promise<DietaryRecommendationsOutput> {
  return dietaryRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dietaryRecommendationsPrompt',
  input: {schema: DietaryRecommendationsInputSchema},
  output: {schema: DietaryRecommendationsOutputSchema},
  prompt: `You are a registered dietitian providing personalized dietary recommendations.

  Based on the user's food intake log, nutritional needs, and historical eating patterns, provide tailored dietary suggestions. Recommend specific foods to eat or avoid to help the user optimize their health.

  Food Intake Log: {{{foodIntakeLog}}}
  Nutritional Needs: {{{nutritionalNeeds}}}
  Historical Patterns: {{{historicalPatterns}}}

  Dietary Recommendations:`,
});

const dietaryRecommendationsFlow = ai.defineFlow(
  {
    name: 'dietaryRecommendationsFlow',
    inputSchema: DietaryRecommendationsInputSchema,
    outputSchema: DietaryRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
