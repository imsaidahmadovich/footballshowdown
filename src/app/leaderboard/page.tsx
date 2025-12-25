'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Award, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { PlayerStatistic } from '@/lib/data';
import { useLanguage } from '@/context/language-context';
import { withAuth } from '@/components/auth/with-auth';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type LeaderboardPlayer = PlayerStatistic & {
  rank: number;
  totalWins: number;
};

type SortBy = 'coins' | 'totalWins';

function LeaderboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>('coins');

  // Memoize query based on sortBy state
  const statsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const statCollection = collection(firestore, 'playerStatistics');
    
    // For totalWins, we need to fetch, derive the value, and sort on the client.
    // For coins, we can sort directly in Firestore.
    if (sortBy === 'coins') {
        return query(statCollection, orderBy('coins', 'desc'), limit(10));
    }
    // Fetch a larger set for client-side sorting of total wins
    return query(statCollection, limit(50));
    
  }, [firestore, sortBy]);

  const { data: topStats, isLoading } = useCollection<PlayerStatistic>(statsQuery);

   useEffect(() => {
    if (!topStats) {
      setLeaderboard([]);
      return;
    };

    const processedStats = topStats.map(stat => ({
        ...stat,
        totalWins: (stat.silhouetteSoccerGamesWon || 0) + (stat.statDetectiveGamesWon || 0) + (stat.footballerFaceoffGamesWon || 0),
    }));

    let sortedData;
    if (sortBy === 'totalWins') {
        // Sort by totalWins on the client-side
        sortedData = processedStats.sort((a, b) => b.totalWins - a.totalWins);
    } else {
        // Data is already sorted by coins from the Firestore query
        sortedData = processedStats;
    }

    const finalLeaderboard = sortedData.slice(0, 10).map((player, index) => ({
        ...player,
        rank: index + 1,
    }));
  
    setLeaderboard(finalLeaderboard);
    
  }, [topStats, sortBy]);


  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 border-b p-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/">
            <ArrowLeft />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="font-headline text-xl font-bold">{t('leaderboard.title')}</h1>
      </header>
       <div className="p-4">
          <Tabs value={sortBy} onValueChange={(value) => setSortBy(value as SortBy)} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="coins">{t('leaderboard.coins')}</TabsTrigger>
              <TabsTrigger value="totalWins">{t('leaderboard.wins')}</TabsTrigger>
            </TabsList>
          </Tabs>
      </div>
      <main className="flex-1 overflow-y-auto px-4">
        {isLoading ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">{t('leaderboard.loading')}</p>
          </div>
        ) : leaderboard.length === 0 ? (
           <Card className="mt-10 text-center p-8">
              <Trophy className="mx-auto h-12 w-12 text-yellow-500" />
              <CardHeader>
                <CardTitle>{t('leaderboard.noPlayers')}</CardTitle>
              </CardHeader>
           </Card>
        ) : (
          <div className="space-y-4">
            {leaderboard.map((player) => (
              <Card key={player.id} className={cn(
                  "flex items-center p-4 gap-4",
                  player.rank === 1 && "border-yellow-400 bg-yellow-400/10",
                  player.rank === 2 && "border-gray-400 bg-gray-400/10",
                  player.rank === 3 && "border-orange-400 bg-orange-400/10",
              )}>
                <div className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full font-bold",
                     player.rank === 1 && "bg-yellow-400 text-yellow-900",
                     player.rank === 2 && "bg-gray-400 text-gray-900",
                     player.rank === 3 && "bg-orange-400 text-orange-900",
                     player.rank > 3 && "bg-muted text-muted-foreground"
                )}>
                    {player.rank}
                </div>
                <Avatar className="h-12 w-12">
                  <AvatarImage src={player.photoURL} alt={player.displayName} />
                  <AvatarFallback>{player.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-bold">{player.displayName}</p>
                </div>
                <div className="flex flex-col items-end text-sm">
                   <div className="flex items-center gap-1 font-bold">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{player.coins || 0}</span>
                    </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Award className="h-4 w-4" />
                    <span>{player.totalWins} {t('leaderboard.wins')}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default withAuth(LeaderboardPage);
