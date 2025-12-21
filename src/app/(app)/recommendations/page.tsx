"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Bot, Loader, Send } from "lucide-react";
import { getRecommendationsAction, type ActionState } from "@/lib/actions";
import { foodLogData, userProfileData } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

function formatFoodLog(log: typeof foodLogData) {
  return log
    .map(
      (item) =>
        `${item.date}: ${item.name} (${item.quantity}, ${item.preparation}) - ~${item.calories} kcal`
    )
    .join("\n");
}

function formatUserProfile(profile: typeof userProfileData) {
  return `Age: ${profile.age}, Weight: ${profile.weight}kg, Height: ${
    profile.height
  }cm, Activity: ${profile.activityLevel}.
Goals: ${profile.dietaryGoals}.
Restrictions: ${profile.healthRestrictions}.
Preferences: ${profile.dietaryPreferences}.`;
}

function formatHistoricalPatterns(log: typeof foodLogData) {
  // This is a simplified summary. A real app could have more complex logic.
  const summary = log.reduce((acc, item) => {
    acc.totalCalories += item.calories;
    if (item.protein > item.carbs && item.protein > item.fat) acc.highProteinDays++;
    return acc;
  }, { totalCalories: 0, highProteinDays: 0 });

  return `User tends to eat around ${Math.round(summary.totalCalories / 7)} calories per day.
Has had ${summary.highProteinDays} high-protein focused days in the last week.`;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader className="animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Send />
          Generate Recommendations
        </>
      )}
    </Button>
  );
}

export default function RecommendationsPage() {
  const initialState: ActionState = {};
  const [state, formAction] = useFormState(getRecommendationsAction, initialState);

  // Prepare data for the action
  const foodIntakeLog = formatFoodLog(foodLogData.filter(i => i.date === format(new Date(), 'yyyy-MM-dd')));
  const nutritionalNeeds = formatUserProfile(userProfileData);
  const historicalPatterns = formatHistoricalPatterns(foodLogData);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Personalized Recommendations
        </h1>
        <p className="text-muted-foreground">
          Let our AI dietitian provide tailored suggestions based on your unique
          profile and eating habits.
        </p>
      </div>

      <Card>
        <form action={formAction}>
          <input type="hidden" name="foodIntakeLog" value={foodIntakeLog} />
          <input type="hidden" name="nutritionalNeeds" value={nutritionalNeeds} />
          <input type="hidden" name="historicalPatterns" value={historicalPatterns} />
          <CardHeader>
            <CardTitle>Generate Your Plan</CardTitle>
            <CardDescription>
                Click the button below to generate new recommendations. This is based on your full user profile, your food log for today, and a summary of your eating history.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>

      {state?.recommendations && (
          <Card>
              <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                      <Bot />
                      Your AI-Generated Recommendations
                  </CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="prose prose-sm max-w-none text-foreground dark:prose-invert">
                      {state.recommendations.split('\n').map((line, index) => (
                          <p key={index}>{line}</p>
                      ))}
                  </div>
              </CardContent>
          </Card>
      )}

      {state?.error && (
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive">An Error Occurred</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{state.error}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
