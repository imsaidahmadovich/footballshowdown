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
import { footballers, getRandomFootballer, type Footballer, type PlayerStatistic } from '@/lib/data';
import { withAuth } from '@/components/auth/with-auth';
import { useUser, useFirestore, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { useLanguage } from '@/context/language-context';
import { doc, increment, runTransaction, DocumentReference } from 'firebase/firestore';
import { ScrollArea } from '@/components/ui/scroll-area';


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
  const [filteredFootballers, setFilteredFootballers] = useState<Footballer[]>([]);

  useEffect(() => {
    if (userGuess && userGuess.length > 1) {
      setFilteredFootballers(
        footballers.filter((f) =>
          f.name.toLowerCase().includes(userGuess.toLowerCase())
        )
      );
    } else {
      setFilteredFootballers([]);
    }
  }, [userGuess]);

    const getPlayerStatDocRef = (userId: string): DocumentReference<PlayerStatistic> | null => {
        if (!firestore || !userId) return null;
        return doc(firestore, 'playerStatistics', userId) as DocumentReference<PlayerStatistic>;
    };
    const playerStatDocRef = useMemoFirebase(() => getPlayerStatDocRef(user?.uid ?? ''), [firestore, user]);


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

    if (user && firestore && playerStatDocRef) {
      runTransaction(firestore, async (transaction) => {
          const statDoc = await transaction.get(playerStatDocRef);
          const initialData = {
              userId: user.uid,
              displayName: user.displayName,
              photoURL: user.photoURL,
              statDetectiveGamesPlayed: 0,
              statDetectiveGamesWon: 0,
              footballerFaceoffGamesPlayed: 1,
              footballerFaceoffGamesWon: 0,
              clubGuessrGamesPlayed: 0,
              clubGuessrGamesWon: 0,
              coins: 0,
          };
          if (!statDoc.exists()) {
              transaction.set(playerStatDocRef, initialData);
          } else {
              transaction.update(playerStatDocRef, {
                  footballerFaceoffGamesPlayed: increment(1)
              });
          }
      }).catch(async (error) => {
            const permissionError = new FirestorePermissionError({
                path: playerStatDocRef.path,
                operation: 'write',
            });
            errorEmitter.emit('permission-error', permissionError);
      });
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

  const processUserGuess = (guess: string) => {
    if (!guess || isSubmitting) return;

    setIsSubmitting(true);
    setFilteredFootballers([]);
    const currentFootballer = questions[currentQuestionIndex];
    const isUserCorrect = guess.toLowerCase() === currentFootballer.name.toLowerCase();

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
        if (user && firestore && playerStatDocRef && newUserScore > newRivalScore) {
           runTransaction(firestore, async (transaction) => {
              const statDoc = await transaction.get(playerStatDocRef);
              if (statDoc.exists()) {
                   transaction.update(playerStatDocRef, {
                      footballerFaceoffGamesWon: increment(1),
                      coins: increment(25),
                   });
              }
           }).catch(async (error) => {
                const permissionError = new FirestorePermissionError({
                    path: playerStatDocRef.path,
                    operation: 'update',
                    requestResourceData: {
                      footballerFaceoffGamesWon: increment(1),
                      coins: increment(25),
                    }
                });
                errorEmitter.emit('permission-error', permissionError);
           });
        }
      }
      setIsSubmitting(false);
    }, 2000);
  };
  
  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processUserGuess(userGuess);
  };

  const handleSuggestionClick = (name: string) => {
    setUserGuess(name);
    processUserGuess(name);
  };


  const player1Avatar = user?.photoURL;
  const player2Avatar = PlaceHolderImages.find((img) => img.id === 'avatar-2');
  const currentFootballer = questions[currentQuestionIndex];
  const questionImage = currentFootballer
    ? PlaceHolderImages.find((img) => img.id === currentFootballer.portraitImageUrlId)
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

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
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
                      alt="Portrait of a footballer"
                      data-ai-hint={questionImage.imageHint}
                      fill
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full bg-muted flex items-center justify-center">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  </div>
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
                autoComplete='off'
              />
              <Button type="submit" size="icon" className="shrink-0 bg-accent hover:bg-accent/90" disabled={isSubmitting || !userGuess}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
            {filteredFootballers.length > 0 && !isSubmitting && (
                <Card className="mt-2">
                  <ScrollArea className="h-40">
                    <CardContent className="p-2">
                      {filteredFootballers.map((f) => (
                        <div
                          key={f.id}
                          className="cursor-pointer rounded-md p-2 hover:bg-muted"
                          onClick={() => handleSuggestionClick(f.name)}
                        >
                          {f.name}
                        </div>
                      ))}
                    </CardContent>
                  </ScrollArea>
                </Card>
              )}
          </div>
        )}
      </main>
    </div>
  );
}

export default withAuth(FaceOffPage);
