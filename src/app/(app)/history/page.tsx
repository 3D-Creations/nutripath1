'use client';
import { HistoryCharts } from '@/components/history/history-charts';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, limit, query, orderBy } from 'firebase/firestore';
import type { LoggedFood } from '@/lib/types';
import { subDays, format } from 'date-fns';

export default function HistoryPage() {
  const { firestore, user } = useFirebase();

  // Get food logs from the last 7 days
  const historicalLogQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    const sevenDaysAgo = format(subDays(new Date(), 7), 'yyyy-MM-dd');
    const foodLogsRef = collection(firestore, 'users', user.uid, 'foodLogs');
    return query(
      foodLogsRef,
      where('date', '>=', sevenDaysAgo),
      orderBy('date', 'desc')
    );
  }, [firestore, user?.uid]);

  const { data: historicalLog, isLoading } =
    useCollection<LoggedFood>(historicalLogQuery);

  if (isLoading) {
    return <div>Loading history...</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Eating History</h1>
        <p className="text-muted-foreground">
          Review your trends and habits over time to make informed decisions.
        </p>
      </div>
      <HistoryCharts log={historicalLog || []} />
    </div>
  );
}
