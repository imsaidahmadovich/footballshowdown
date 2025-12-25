
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { PlayerStatistic } from '@/lib/data';
import { useLanguage } from '@/context/language-context';
import { withAuth } from '@/components/auth/with-auth';
import { cn } from '@/lib/utils';

type LeaderboardPlayer = PlayerStatistic & {
  rank: number;
};


function LeaderboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  
  const statsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const statCollection = collection(firestore, 'playerStatistics');
    return query(statCollection, orderBy('coins', 'desc'), limit(10));
  }, [firestore]);

  const { data: topStats, isLoading } = useCollection<PlayerStatistic>(statsQuery);

  const leaderboard: LeaderboardPlayer[] = (topStats || []).map((player, index) => ({
    ...player,
    rank: index + 1,
  }));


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
       
      <main className="flex-1 overflow-y-auto p-4">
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
                <div className="flex items-center gap-1 font-bold text-lg">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span>{player.coins || 0}</span>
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
