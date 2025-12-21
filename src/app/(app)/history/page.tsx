import { HistoryCharts } from "@/components/history/history-charts";
import { foodLogData } from "@/lib/data";

export default function HistoryPage() {
  // In a real app, you would fetch this data for the user
  const historicalLog = foodLogData;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Eating History</h1>
        <p className="text-muted-foreground">
          Review your trends and habits over time to make informed decisions.
        </p>
      </div>
      <HistoryCharts log={historicalLog} />
    </div>
  );
}
