import { Flame, Droplets, Beef, Wheat } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DailyLog } from "@/components/dashboard/daily-log";
import { foodLogData, recommendedDailyValues, userProfileData } from "@/lib/data";
import { format } from 'date-fns';
import { MacroCharts } from "@/components/dashboard/macro-charts";

export default function DashboardPage() {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todaysLog = foodLogData.filter(item => item.date === todayStr);

  const totals = todaysLog.reduce(
    (acc, item) => {
      acc.calories += item.calories;
      acc.protein += item.protein;
      acc.carbs += item.carbs;
      acc.fat += item.fat;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const calorieProgress = (totals.calories / recommendedDailyValues.calories) * 100;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {userProfileData.name.split(" ")[0]}!
        </h1>
        <p className="text-muted-foreground">
          Here's a summary of your nutrition for today, {format(new Date(), 'MMMM d, yyyy')}.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Calories</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.calories.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">
              / {recommendedDailyValues.calories} kcal goal
            </p>
            <Progress value={calorieProgress} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Protein</CardTitle>
            <Beef className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.protein.toFixed(0)}g</div>
            <p className="text-xs text-muted-foreground">
              / {recommendedDailyValues.protein}g goal
            </p>
            <Progress value={(totals.protein/recommendedDailyValues.protein)*100} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Carbs</CardTitle>
            <Wheat className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.carbs.toFixed(0)}g</div>
            <p className="text-xs text-muted-foreground">
              / {recommendedDailyValues.carbs}g goal
            </p>
            <Progress value={(totals.carbs/recommendedDailyValues.carbs)*100} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fat</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.fat.toFixed(0)}g</div>
            <p className="text-xs text-muted-foreground">/ {recommendedDailyValues.fat}g goal</p>
            <Progress value={(totals.fat/recommendedDailyValues.fat)*100} className="mt-2 h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
          <DailyLog />
          <MacroCharts log={todaysLog} />
      </div>
    </div>
  );
}
