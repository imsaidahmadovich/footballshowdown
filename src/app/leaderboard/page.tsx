'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Award, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { PlayerStatistic, UserProfile } from '@/lib/data';
import { useLanguage } from '@/context/language-context';
import { withAuth } from '@/components/auth/with-auth';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type LeaderboardPlayer = {
  rank: number;
  user: UserProfile;
  stats: PlayerStatistic;
  totalWins: number;
};

type SortBy = 'coins' | 'totalWins';

function LeaderboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortBy>('coins');
  const [users, setUsers] = useState<UserProfile[]>([]);

  // Memoize queries
  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const statsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const statCollection = collection(firestore, 'playerStatistics');
    if (sortBy === 'coins') {
        return query(statCollection, orderBy('coins', 'desc'), limit(10));
    }
    // For totalWins, we fetch and sort on the client as it's a derived value
    return query(statCollection, limit(50)); // Fetch more to sort accurately
  }, [firestore, sortBy]);

  const { data: userDocs, isLoading: usersLoading } = useCollection<UserProfile>(usersQuery);
  const { data: topStats, isLoading: statsLoading } = useCollection<PlayerStatistic>(statsQuery);

   useEffect(() => {
    if (userDocs) {
      setUsers(userDocs);
    }
  }, [userDocs]);

  useEffect(() => {
    const calculateLeaderboard = () => {
        if (!topStats || !users.length) {
            setLeaderboard([]);
            setIsLoading(false);
            return;
        };

        const combinedData = topStats.map(stat => {
            const user = users.find(u => u.id === stat.userId);
            const totalWins = (stat.silhouetteSoccerGamesWon || 0) + (stat.statDetectiveGamesWon || 0) + (stat.footballerFaceoffGamesWon || 0);
            return { user, stat, totalWins };
        }).filter(item => !!item.user);

        let sortedData;
        if (sortBy === 'totalWins') {
            sortedData = combinedData.sort((a, b) => b.totalWins - a.totalWins).slice(0, 10);
        } else {
            // Data is already sorted by coins from the Firestore query
            sortedData = combinedData;
        }

        const finalLeaderboard = sortedData.map((item, index) => ({
            rank: index + 1,
            user: item.user as UserProfile,
            stats: item.stat,
            totalWins: item.totalWins,
        }));
      
        setLeaderboard(finalLeaderboard as LeaderboardPlayer[]);
        setIsLoading(false);
    }
    
    setIsLoading(usersLoading || statsLoading);
    if(!usersLoading && !statsLoading) {
        calculateLeaderboard();
    }
    
  }, [users, topStats, usersLoading, statsLoading, sortBy]);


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
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">{t('leaderboard.loading')}</p>
          </div>
        ) : leaderboard.length === 0 ? (
           <Card className="text-center p-8">
              <Trophy className="mx-auto h-12 w-12 text-yellow-500" />
              <CardHeader>
                <CardTitle>{t('leaderboard.noPlayers')}</CardTitle>
              </CardHeader>
           </Card>
        ) : (
          <div className="space-y-4">
            {leaderboard.map((player) => (
              <Card key={player.user.id} className={cn(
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
                  <AvatarImage src={player.user.photoURL} alt={player.user.displayName} />
                  <AvatarFallback>{player.user.displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-bold">{player.user.displayName}</p>
                </div>
                <div className="flex flex-col items-end text-sm">
                   <div className="flex items-center gap-1 font-bold">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{player.stats.coins || 0}</span>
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
