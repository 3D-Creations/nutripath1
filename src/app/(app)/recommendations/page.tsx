'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Bot, Loader, Send } from 'lucide-react';
import { getRecommendationsAction, type ActionState } from '@/lib/actions';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, orderBy, query, limit, where } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { format } from 'date-fns';
import type { LoggedFood, UserProfile } from '@/lib/types';
import { useMemo } from 'react';

function formatFoodLog(log: LoggedFood[] | null) {
  if (!log) return 'No food logged for today.';
  return log
    .map(
      (item) =>
        `${item.date}: ${item.name} (${item.quantity}, ${
          item.preparation
        }) - ~${item.calories} kcal`
    )
    .join('\n');
}

function formatUserProfile(profile: UserProfile | null) {
  if (!profile) return 'User profile not available.';
  return `Age: ${profile.age}, Weight: ${profile.weight}kg, Height: ${
    profile.height
  }cm, Activity: ${profile.activityLevel}.
Goals: ${profile.dietaryGoals}.
Restrictions: ${profile.healthRestrictions}.
Preferences: ${profile.dietaryPreferences}.`;
}

function formatHistoricalPatterns(log: LoggedFood[] | null) {
  if (!log || log.length === 0) return 'No historical data available.';
  // This is a simplified summary. A real app could have more complex logic.
  const summary = log.reduce(
    (acc, item) => {
      acc.totalCalories += item.calories;
      if (item.protein > item.carbs && item.protein > item.fat)
        acc.highProteinDays++;
      return acc;
    },
    { totalCalories: 0, highProteinDays: 0, days: new Set(log.map(i => i.date)).size }
  );

  const avgCalories = summary.totalCalories / (summary.days || 1);

  return `User tends to eat around ${Math.round(
    avgCalories
  )} calories per day.
Has had ${
    summary.highProteinDays
  } high-protein focused days recently.`;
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
  const { user, firestore } = useFirebase();
  const initialState: ActionState = {};
  const [state, formAction] = useActionState(
    getRecommendationsAction,
    initialState
  );

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  const { data: userProfile } = useDoc<UserProfile>(userProfileRef);

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todaysLogQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    const foodLogsRef = collection(firestore, 'users', user.uid, 'foodLogs');
    return query(foodLogsRef, where('date', '==', todayStr));
  }, [firestore, user?.uid, todayStr]);
  const { data: todaysLog } = useCollection<LoggedFood>(todaysLogQuery);
  
  const historicalLogQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    const foodLogsRef = collection(firestore, 'users', user.uid, 'foodLogs');
    return query(foodLogsRef, orderBy('date', 'desc'), limit(50));
  }, [firestore, user?.uid]);
  const { data: historicalLog } = useCollection<LoggedFood>(historicalLogQuery);


  // Prepare data for the action
  const foodIntakeLog = useMemo(() => formatFoodLog(todaysLog), [todaysLog]);
  const nutritionalNeeds = useMemo(() => formatUserProfile(userProfile), [userProfile]);
  const historicalPatterns = useMemo(() => formatHistoricalPatterns(historicalLog), [historicalLog]);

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
          <input
            type="hidden"
            name="nutritionalNeeds"
            value={nutritionalNeeds}
          />
          <input
            type="hidden"
            name="historicalPatterns"
            value={historicalPatterns}
          />
          <CardHeader>
            <CardTitle>Generate Your Plan</CardTitle>
            <CardDescription>
              Click the button below to generate new recommendations. This is
              based on your full user profile, your food log for today, and a
              summary of your eating history.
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
            <CardTitle className="text-destructive">
              An Error Occurred
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{state.error}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
