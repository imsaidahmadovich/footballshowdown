'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { footballers, getRandomFootballer, type Footballer } from '@/lib/data';
import { withAuth } from '@/components/auth/with-auth';
import { useUser, useFirestore } from '@/firebase';
import { useLanguage } from '@/context/language-context';
import { doc, increment, runTransaction, getDoc } from 'firebase/firestore';
import type { PlayerStatistic } from '@/lib/data';
import { useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';


const PlayerCard = ({
  name,
  score,
  avatarUrl,
  isUser,
  avatarHint,
}: {
  name: string;
  score: number;
  avatarUrl: string;
  isUser?: boolean;
  avatarHint?: string;
}) => {
  const { t } = useLanguage();
  return (
    <div
      className={cn('flex items-center gap-3', isUser ? 'flex-row-reverse' : '')}
    >
      <Avatar>
        <AvatarImage src={avatarUrl} data-ai-hint={avatarHint} />
        <AvatarFallback>{name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div
        className={cn('flex flex-col', isUser ? 'text-right' : 'text-left')}
      >
        <p className="font-bold">{name}</p>
        <p className="text-sm text-muted-foreground">
          {t('faceOff.score')}: {score}
        </p>
      </div>
    </div>
  );
};

const GAME_ROUNDS = 5;

function FaceOffPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { t } = useLanguage();

  const [gameStage, setGameStage] = useState<'starting' | 'playing' | 'finished'>('starting');
  const [questions, setQuestions] = useState<Footballer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userScore, setUserScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [userGuess, setUserGuess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [roundResult, setRoundResult] = useState<'user' | 'rival' | 'draw' | 'none'>('none');

  const playerStatsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'playerStatistics');
  }, [firestore, user]);
  const { data: playerStats } = useCollection<PlayerStatistic>(playerStatsQuery);
  const userStat = playerStats?.[0] ?? null;

 const setupGame = async () => {
    let selectedQuestions: Footballer[] = [];
    let usedIds: number[] = [];
    while (selectedQuestions.length < GAME_ROUNDS) {
      const newFootballer = getRandomFootballer(usedIds);
      selectedQuestions.push(newFootballer);
      usedIds.push(newFootballer.id);
    }
    setQuestions(selectedQuestions);
    setCurrentQuestionIndex(0);
    setUserScore(0);
    setRivalScore(0);
    setGameStage('playing');

    if (user && firestore) {
      const userStatRef = doc(collection(firestore, 'users', user.uid, 'playerStatistics'));
      const topLevelStatRef = doc(firestore, 'playerStatistics', user.uid); // Denormalized for leaderboard
      
      try {
        await runTransaction(firestore, async (transaction) => {
           transaction.set(userStatRef, {
                id: userStatRef.id,
                userId: user.uid,
                footballerFaceoffGamesPlayed: increment(1)
            }, { merge: true });

            transaction.set(topLevelStatRef, {
                userId: user.uid,
                footballerFaceoffGamesPlayed: increment(1)
            }, { merge: true });
        });
      } catch (e) {
        console.error("Transaction failed: ", e);
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (gameStage === 'starting') {
        setupGame();
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [gameStage, user, firestore]);

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userGuess || isSubmitting) return;

    setIsSubmitting(true);
    const currentFootballer = questions[currentQuestionIndex];
    const isUserCorrect = userGuess.toLowerCase() === currentFootballer.name.toLowerCase();

    // Simple AI opponent logic
    const isRivalCorrect = Math.random() > 0.4; // 60% chance of being correct

    let newUserScore = userScore;
    let newRivalScore = rivalScore;

    if (isUserCorrect) {
      newUserScore += 1;
      setUserScore(newUserScore);
    }
    if (isRivalCorrect) {
      newRivalScore += 1;
      setRivalScore(newRivalScore);
    }

    if(isUserCorrect && !isRivalCorrect) setRoundResult('user');
    else if (!isUserCorrect && isRivalCorrect) setRoundResult('rival');
    else if (isUserCorrect && isRivalCorrect) setRoundResult('draw');
    else setRoundResult('none');


    setTimeout(() => {
      if (currentQuestionIndex < GAME_ROUNDS - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setUserGuess('');
        setRoundResult('none');
      } else {
        // Game finished
        setGameStage('finished');
        if (user && newUserScore > newRivalScore) {
          const statRef = doc(firestore, 'users', user.uid, 'playerStatistics', userStat.id);
          const topLevelStatRef = doc(firestore, 'playerStatistics', user.uid);
          try {
             runTransaction(firestore, async (transaction) => {
                 transaction.update(statRef, {
                    footballerFaceoffGamesWon: increment(1),
                    coins: increment(25),
                 });
                 transaction.update(topLevelStatRef, {
                    footballerFaceoffGamesWon: increment(1),
                    coins: increment(25),
                 });
             });
          } catch(e) {
            console.error("Game win transaction failed: ", e);
          }
        }
      }
      setIsSubmitting(false);
    }, 2000);
  };

  const player1Avatar = user?.photoURL;
  const player2Avatar = PlaceHolderImages.find((img) => img.id === 'avatar-2');
  const currentFootballer = questions[currentQuestionIndex];
  const questionImage = currentFootballer
    ? PlaceHolderImages.find((img) => img.id === currentFootballer.silhouetteImageUrlId)
    : null;

  if (gameStage === 'starting') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="font-headline text-xl text-muted-foreground">{t('faceOff.matchStarting')}</p>
      </div>
    );
  }

  const winner = userScore > rivalScore ? user?.displayName : (rivalScore > userScore ? 'RivalPlayer' : 'draw');


  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 border-b p-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/">
            <ArrowLeft />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="font-headline text-xl font-bold">{t('faceOff.title')}</h1>
      </header>

      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="p-4">
          <div className="flex items-center justify-between">
            <PlayerCard
              name={user?.displayName || 'You'}
              score={userScore}
              avatarUrl={player1Avatar || ''}
              isUser
            />
            <p className="font-headline text-2xl text-muted-foreground">
              {t('faceOff.vs')}
            </p>
            <PlayerCard
              name="RivalPlayer"
              score={rivalScore}
              avatarUrl={player2Avatar?.imageUrl || ''}
              avatarHint={player2Avatar?.imageHint}
            />
          </div>
          <Progress value={((currentQuestionIndex + 1) / GAME_ROUNDS) * 100} className="mt-4 h-2" />
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {gameStage === 'finished' ? (
            <Card className="text-center">
              <CardHeader>
                <CardTitle className="font-headline text-3xl">
                  {winner === 'draw' ? t('faceOff.draw') : `${winner} ${t('faceOff.wins')}!`}
                </CardTitle>
                <CardDescription>
                  {t('faceOff.finalScore')}: {userScore} - {rivalScore}
                </CardDescription>
              </CardHeader>
              <CardContent>
                 {userScore > rivalScore && <p className="text-lg font-bold text-accent">+25 {t('profile.coins')}</p>}
              </CardContent>
              <CardFooter className="flex-col gap-4">
                <Button onClick={setupGame} className="w-full" size="lg">{t('stat.playAgain')}</Button>
                 <Button variant="outline" asChild className="w-full">
                  <Link href="/">{t('bottomNav.home')}</Link>
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle className="font-headline text-center">
                  {t('faceOff.whoIsThis')} ({currentQuestionIndex + 1} / {GAME_ROUNDS})
                </CardTitle>
                 {isSubmitting && roundResult !== 'none' && (
                    <CardDescription className={cn(
                        "text-center font-bold",
                        roundResult === 'user' && 'text-green-500',
                        roundResult === 'rival' && 'text-red-500',
                        roundResult === 'draw' && 'text-yellow-500',
                    )}>
                        {
                            roundResult === 'user' ? t('faceOff.pointYou') :
                            roundResult === 'rival' ? t('faceOff.pointRival') :
                            t('faceOff.pointBoth')
                        }
                    </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {questionImage ? (
                  <div className="relative aspect-[4/3] w-full bg-muted">
                     <Image
                      src={questionImage.imageUrl}
                      alt="Silhouette of a footballer"
                      data-ai-hint={questionImage.imageHint}
                      fill
                      className="object-contain brightness-[0.1] contrast-125"
                    />
                  </div>
                ) : (
                  <Loader2 className="h-32 w-full animate-spin text-primary" />
                )}
              </CardContent>
            </Card>
          )}
        </div>
        {gameStage === 'playing' && (
          <div className="mt-auto border-t bg-card/80 p-4 backdrop-blur-sm">
            <form onSubmit={handleGuessSubmit} className="flex items-center gap-2">
              <Input
                type="text"
                value={userGuess}
                onChange={(e) => setUserGuess(e.target.value)}
                placeholder={t('faceOff.guessPlaceholder')}
                className="flex-1"
                disabled={isSubmitting}
              />
              <Button type="submit" size="icon" className="shrink-0 bg-accent hover:bg-accent/90" disabled={isSubmitting || !userGuess}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default withAuth(FaceOffPage);
