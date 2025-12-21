'use server';

/**
 * @fileOverview Identifies food from an image and provides nutritional information.
 *
 * - `identifyFoodFromImage` - A function that handles the food identification process.
 * - `IdentifyFoodFromImageInput` - The input type for the `identifyFoodFromImage` function.
 * - `IdentifyFoodFromImageOutput` - The return type for the `identifyFoodFromImage` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyFoodFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a food item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyFoodFromImageInput = z.infer<typeof IdentifyFoodFromImageInputSchema>;

const FoodItemSchema = z.object({
    name: z.string().describe('The name of the food identified in the image.'),
    calories: z.number().describe('The estimated number of calories for a typical serving of this food.'),
    protein: z.number().describe('The estimated grams of protein for a typical serving of this food.'),
    carbs: z.number().describe('The estimated grams of carbohydrates for a typical serving of this food.'),
    fat: z.number().describe('The estimated grams of fat for a typical serving of this food.'),
});

const IdentifyFoodFromImageOutputSchema = z.object({
  foodItems: z.array(FoodItemSchema).describe("A list of food items identified in the image."),
});
export type IdentifyFoodFromImageOutput = z.infer<typeof IdentifyFoodFromImageOutputSchema>;


export async function identifyFoodFromImage(
  input: IdentifyFoodFromImageInput
): Promise<IdentifyFoodFromImageOutput> {
  return identifyFoodFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyFoodPrompt',
  input: {schema: IdentifyFoodFromImageInputSchema},
  output: {schema: IdentifyFoodFromImageOutputSchema},
  prompt: `You are an expert nutritionist. Analyze the image provided and identify all distinct food items present. If there are multiple items, list each one.
  
  For each item, provide your best estimate for the nutritional information for a standard serving.
  
  If the image contains only one food item, return a list with a single item.

  Food Photo: {{media url=photoDataUri}}`,
});

const identifyFoodFlow = ai.defineFlow(
  {
    name: 'identifyFoodFlow',
    inputSchema: IdentifyFoodFromImageInputSchema,
    outputSchema: IdentifyFoodFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
