'use server';

import { getDietaryRecommendations } from '@/ai/flows/personalized-dietary-recommendations';
import { z } from 'zod';

const ActionStateSchema = z.object({
  recommendations: z.string().optional(),
  error: z.string().optional(),
});

export type ActionState = z.infer<typeof ActionStateSchema>;

export async function getRecommendationsAction(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const foodIntakeLog = formData.get('foodIntakeLog') as string;
  const nutritionalNeeds = formData.get('nutritionalNeeds') as string;
  const historicalPatterns = formData.get('historicalPatterns') as string;

  if (!foodIntakeLog || !nutritionalNeeds || !historicalPatterns) {
    return { error: 'Missing required information to generate recommendations.' };
  }

  try {
    const result = await getDietaryRecommendations({
      foodIntakeLog,
      nutritionalNeeds,
      historicalPatterns,
    });
    return { recommendations: result.recommendations };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate recommendations. Please try again later.' };
  }
}
