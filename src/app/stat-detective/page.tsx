'use client';

import { useState, useTransition, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ArrowLeft, Lightbulb, Loader2, Weight, Ruler, Club, Target } from 'lucide-react';
import type { Footballer } from '@/lib/data';
import { getRandomFootballer, footballers } from '@/lib/data';
import { getSmartClueAction } from '@/app/actions';
import type { SmartClueOutput } from '@/ai/flows/smart-clue-generation';
import { ScrollArea } from '@/components/ui/scroll-area';

const formSchema = z.object({
  guess: z.string().min(2, { message: 'Guess must be at least 2 characters.' }),
});

export default function StatDetectivePage() {
  const [footballer, setFootballer] = useState<Footballer | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [clue, setClue] = useState<SmartClueOutput | null>(null);
  const [clueLevel, setClueLevel] = useState(1);
  const [isClueLoading, startClueTransition] = useTransition();
  const [filteredFootballers, setFilteredFootballers] = useState<Footballer[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { guess: '' },
  });

  const guessValue = form.watch('guess');

  useEffect(() => {
    setFootballer(getRandomFootballer());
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
    setIsCorrect(null);
    setClue(null);
    setClueLevel(1);
    form.reset();
    setFootballer(getRandomFootballer(footballer?.id));
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (values.guess.toLowerCase() === footballer?.name.toLowerCase()) {
      setIsCorrect(true);
      toast({
        title: 'Correct!',
        description: `You guessed ${footballer.name}!`,
      });
    } else {
      setIsCorrect(false);
      toast({
        variant: 'destructive',
        title: 'Incorrect!',
        description: 'That\'s not the right player. Try again!',
      });
    }
    setFilteredFootballers([]);
  };

  const handleSuggestionClick = (name: string) => {
    form.setValue('guess', name);
    form.handleSubmit(onSubmit)();
  };
  
  const handleGetClue = () => {
    if (!footballer) return;
    startClueTransition(async () => {
      const knownStats = `The player's name is ${footballer.name}. Height: ${footballer.stats.height}, Weight: ${footballer.stats.weight}, Club: ${footballer.stats.club}, Goals: ${footballer.stats.careerGoals}.`;
      const newClue = await getSmartClueAction({
        knownStats,
        clueLevel,
      });
      setClue(newClue);
      setClueLevel((prev) => prev + 1);
    });
  };

  if (!footballer) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = [
    { label: 'Height', value: footballer.stats.height, icon: Ruler },
    { label: 'Weight', value: footballer.stats.weight, icon: Weight },
    { label: 'Club', value: footballer.stats.club, icon: Club },
    { label: 'Career Goals', value: footballer.stats.careerGoals, icon: Target },
  ];

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 border-b p-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/">
            <ArrowLeft />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="font-headline text-xl font-bold">Stat Detective</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-center text-2xl">Who Am I?</CardTitle>
            <CardDescription className="text-center">Use these stats to identify the player.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            {stats.map(stat => (
              <Card key={stat.label} className="flex flex-col items-center justify-center p-4 text-center">
                <stat.icon className="h-6 w-6 text-primary" />
                <p className="mt-2 text-lg font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </Card>
            ))}
          </CardContent>
        </Card>
        
        {isCorrect === null && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <FormField
                control={form.control}
                name="guess"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Your Guess</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter player's name" {...field} className="text-center text-lg h-12" autoComplete="off" />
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
              <Button type="submit" className="w-full" size="lg">Submit Guess</Button>
            </form>
          </Form>
        )}

        {isCorrect !== null && (
          <div className="mt-6 text-center">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-2xl">
                  {isCorrect ? 'You got it!' : 'Nice try!'}
                </CardTitle>
                <CardDescription>
                  The player was {footballer.name}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                 <Button onClick={handleNextPlayer} className="w-full" size="lg">Next Player</Button>
              </CardFooter>
            </Card>
          </div>
        )}

        <div className="mt-6 space-y-4">
          <Button
            variant="outline"
            className="w-full border-accent text-accent-foreground hover:bg-accent/10 hover:text-accent-foreground"
            onClick={handleGetClue}
            disabled={isClueLoading || isCorrect !== null}
          >
            {isClueLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Lightbulb className="mr-2 h-4 w-4" />
            )}
            Get a Clue (Level {clueLevel})
          </Button>

          {clue && (
            <Alert className="bg-accent/5 border-accent/20">
              <Lightbulb className="h-4 w-4 text-accent" />
              <AlertTitle className="text-accent font-headline">Smart Clue</AlertTitle>
              <AlertDescription>
                {clue.isVisualClue && clue.visualClueDataUri ? (
                  <Image
                    src={clue.visualClueDataUri}
                    alt="Visual Clue"
                    width={300}
                    height={300}
                    className="mt-2 rounded-md"
                  />
                ) : (
                  clue.clue
                )}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </main>
    </div>
  );
}
