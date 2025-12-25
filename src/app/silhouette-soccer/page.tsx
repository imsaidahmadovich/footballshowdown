'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';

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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Lightbulb, Loader2, Weight, Ruler, Club, Target } from 'lucide-react';
import type { Footballer, Stat, PlayerStatistic } from '@/lib/data';
import { getRandomFootballer, footballers } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { withAuth } from '@/components/auth/with-auth';
import { useLanguage } from '@/context/language-context';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, increment, setDoc, runTransaction } from 'firebase/firestore';


const formSchema = z.object({
  guess: z.string().min(2, { message: 'Guess must be at least 2 characters.' }),
});

const MAX_ATTEMPTS = 6;

function SilhouetteSoccerPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [footballer, setFootballer] = useState<Footballer | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [filteredFootballers, setFilteredFootballers] = useState<Footballer[]>([]);
  const [revealedStats, setRevealedStats] = useState<Stat[]>([]);
  const { toast } = useToast();
  const { t } = useLanguage();

  const playerStatsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'playerStatistics');
  }, [firestore, user]);
  const { data: playerStats } = useCollection<PlayerStatistic>(playerStatsQuery);
  const userStat = playerStats?.[0] ?? null;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { guess: '' },
  });

  const guessValue = form.watch('guess');

  const setupNewGame = async () => {
    const newFootballer = getRandomFootballer(footballer?.id);
    setFootballer(newFootballer);
    setIsCorrect(null);
    form.reset();
    setGuesses([]);
    setRevealedStats([]);
     if (user && firestore) {
      const userStatCollectionRef = collection(firestore, 'users', user.uid, 'playerStatistics');
      const userStatDocRef = doc(userStatCollectionRef); // Create a new doc ref for user-specific stats
      const topLevelStatRef = doc(firestore, 'playerStatistics', user.uid); // Denormalized for leaderboard

      try {
        await runTransaction(firestore, async (transaction) => {
          // Update nested user stat
          transaction.set(userStatDocRef, { 
            id: userStatDocRef.id,
            userId: user.uid,
            silhouetteSoccerGamesPlayed: increment(1) 
          }, { merge: true });

          // Update top-level stat for leaderboard
          transaction.set(topLevelStatRef, { 
            userId: user.uid,
            silhouetteSoccerGamesPlayed: increment(1) 
          }, { merge: true });
        });
      } catch (e) {
        console.error("Transaction failed: ", e);
      }
    }
  };

  useEffect(() => {
    setupNewGame();
  }, []);

  useEffect(() => {
    if (guessValue && guessValue.length > 0) {
      setFilteredFootballers(
        footballers.filter((f) =>
          f.name.toLowerCase().includes(guessValue.toLowerCase())
        )
      );
    } else {
      setFilteredFootballers([]);
    }
  }, [guessValue]);

  const handleNextPlayer = () => {
    setupNewGame();
  };
  
  const revealNextStatAsClue = () => {
    if (!footballer) return;
    const allStats: Stat[] = [
      { label: 'Club', value: footballer.stats.club, icon: Club },
      { label: 'Height', value: footballer.stats.height, icon: Ruler },
      { label: 'Weight', value: footballer.stats.weight, icon: Weight },
      { label: 'Career Goals', value: footballer.stats.careerGoals, icon: Target },
    ];

    const unrevealedStats = allStats.filter(
      (stat) => !revealedStats.some((rs) => rs.label === stat.label)
    );

    if (unrevealedStats.length > 0) {
      setRevealedStats((prev) => [...prev, unrevealedStats[0]]);
    }
  };

  const handleCorrectGuess = async () => {
    if (!user || !userStat) return;
    const statRef = doc(firestore, 'users', user.uid, 'playerStatistics', userStat.id);
    const topLevelStatRef = doc(firestore, 'playerStatistics', user.uid); // Denormalized ref
    
    try {
        await runTransaction(firestore, async (transaction) => {
            transaction.update(statRef, {
                silhouetteSoccerGamesWon: increment(1),
                coins: increment(10)
            });
             transaction.update(topLevelStatRef, {
                silhouetteSoccerGamesWon: increment(1),
                coins: increment(10)
            });
        });
        toast({
            title: t('silhouette.correctToast.title'),
            description: t('silhouette.correctToast.description', { playerName: footballer!.name }),
        });
        toast({
            title: t('silhouette.coinsAdded'),
            description: '',
        });
    } catch(e) {
        console.error("Correct guess transaction failed: ", e);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not update your stats.",
        });
    }
  }

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!footballer) return;
    const currentGuesses = [...guesses, values.guess];
    setGuesses(currentGuesses);
    
    if (values.guess.toLowerCase() === footballer.name.toLowerCase()) {
      setIsCorrect(true);
      handleCorrectGuess();
    } else {
      toast({
        variant: 'destructive',
        title: t('silhouette.incorrectToast.title'),
        description: t('silhouette.incorrectToast.description'),
      });
      if (currentGuesses.length >= MAX_ATTEMPTS) {
        setIsCorrect(false); // Game over
      }
    }
    setFilteredFootballers([]);
    form.reset();
  };

  const handleSuggestionClick = (name: string) => {
    form.setValue('guess', name);
    form.handleSubmit(onSubmit)();
  };

  const silhouetteImage = PlaceHolderImages.find(img => img.id === footballer?.silhouetteImageUrlId);
  const portraitImage = PlaceHolderImages.find(p => p.id === footballer?.portraitImageUrlId);

  const attemptsLeft = MAX_ATTEMPTS - guesses.length;
  const isGameOver = attemptsLeft <= 0 || isCorrect === true;

  const getStatLabel = (label: 'Height' | 'Weight' | 'Career Goals' | 'Club') => {
    switch (label) {
      case 'Height': return t('stat.height');
      case 'Weight': return t('stat.weight');
      case 'Career Goals': return t('stat.careerGoals');
      case 'Club': return t('stat.club');
    }
  }

  if (!footballer || !silhouetteImage) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 border-b p-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/">
            <ArrowLeft />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <div className="flex-1">
            <h1 className="font-headline text-xl font-bold">{t('silhouette.title')}</h1>
            {!isGameOver && <p className="text-sm text-muted-foreground">{t('stat.attemptsLeft', { attemptsLeft, attempts: attemptsLeft })}</p>}
        </div>
        {!isGameOver && (
          <Button variant="outline" size="sm" onClick={revealNextStatAsClue}>
            <Lightbulb className="mr-2 h-4 w-4" />
            {t('silhouette.getClue')}
          </Button>
        )}
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <Card className="overflow-hidden">
          <div className="relative aspect-[3/4] w-full bg-gradient-to-br from-primary/10 to-primary/30">
          <Image
              src={silhouetteImage.imageUrl}
              alt="Silhouette of a footballer"
              data-ai-hint={silhouetteImage.imageHint}
              fill
              className="object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.5)] brightness-[0.1] contrast-125"
              priority
            />
          </div>
        </Card>

        {isGameOver ? (
          <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-6 text-center"
            >
                <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">
                    {isCorrect ? t('silhouette.youGotIt') : t('stat.gameOver')}
                    </CardTitle>
                    <CardDescription>
                    {t('silhouette.playerWas', { playerName: footballer.name })}
                    </CardDescription>
                </CardHeader>
                {portraitImage && (
                    <CardContent>
                    <Image src={portraitImage.imageUrl} alt={footballer.name} width={150} height={200} className="mx-auto rounded-lg shadow-lg" data-ai-hint={portraitImage.imageHint} />
                    </CardContent>
                )}
                <CardFooter>
                    <Button onClick={handleNextPlayer} className="w-full" size="lg">{t('silhouette.nextPlayer')}</Button>
                </CardFooter>
                </Card>
            </motion.div>
          </AnimatePresence>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <FormField
                control={form.control}
                name="guess"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">{t('silhouette.guessPlaceholder')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('silhouette.guessPlaceholder')} {...field} className="text-center text-lg h-12" autoComplete="off" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {filteredFootballers.length > 0 && (
                <Card>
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
              <Button type="submit" className="w-full" size="lg">{t('silhouette.submitGuess')}</Button>
            </form>
          </Form>
        )}

        <div className="mt-6 space-y-4">
          <AnimatePresence>
            {revealedStats.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-4">
                {revealedStats.map((stat) => (
                  <Card key={stat.label} className="flex flex-col items-center justify-center p-4 text-center h-full bg-accent/10 border-accent/20">
                    <stat.icon className="h-6 w-6 text-accent" />
                    <p className="mt-2 text-lg font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{getStatLabel(stat.label)}</p>
                  </Card>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {guesses.length > 0 && !isGameOver && (
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-headline">{t('stat.yourGuesses')}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                    {guesses.map((g, i) => (
                        <div key={i} className={cn(
                            "px-3 py-1 rounded-full text-sm font-medium",
                             g.toLowerCase() === footballer.name.toLowerCase() ? 'bg-green-500/20 text-green-200' : 'bg-destructive/20 text-destructive-foreground'
                        )}>
                            {g}
                        </div>
                    ))}
                </CardContent>
            </Card>
           )}
        </div>
      </main>
    </div>
  );
}

export default withAuth(SilhouetteSoccerPage);
