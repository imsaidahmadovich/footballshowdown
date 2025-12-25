'use client';

import { useState, useTransition, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ArrowLeft, Lightbulb, Loader2 } from 'lucide-react';
import type { Footballer } from '@/lib/data';
import { getRandomFootballer } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getSmartClueAction } from '@/app/actions';
import type { SmartClueOutput } from '@/ai/flows/smart-clue-generation';
import { withAuth } from '@/components/auth/with-auth';
import { useLanguage } from '@/context/language-context';

const formSchema = z.object({
  guess: z.string().min(2, { message: 'Guess must be at least 2 characters.' }),
});

function SilhouetteSoccerPage() {
  const [footballer, setFootballer] = useState<Footballer | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [clue, setClue] = useState<SmartClueOutput | null>(null);
  const [clueLevel, setClueLevel] = useState(1);
  const [isClueLoading, startClueTransition] = useTransition();
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    setFootballer(getRandomFootballer());
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { guess: '' },
  });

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
        title: t('silhouette.correctToast.title'),
        description: t('silhouette.correctToast.description', { playerName: footballer.name }),
      });
    } else {
      setIsCorrect(false);
      toast({
        variant: 'destructive',
        title: t('silhouette.incorrectToast.title'),
        description: t('silhouette.incorrectToast.description'),
      });
    }
  };
  
  const handleGetClue = () => {
    if (!footballer) return;
    startClueTransition(async () => {
      const knownStats = `The player's name is ${footballer.name}. Height: ${footballer.stats.height}, Weight: ${footballer.stats.weight}, Club: ${footballer.stats.club}, Goals: ${footballer.stats.careerGoals}.`;
      const newClue = await getSmartClueAction({
        knownStats,
        clueLevel,
        footballerName: footballer.name,
      });
      setClue(newClue);
      setClueLevel((prev) => prev + 1);
    });
  };

  const silhouetteImage = PlaceHolderImages.find(img => img.id === footballer?.silhouetteImageUrlId);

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
        <h1 className="font-headline text-xl font-bold">{t('silhouette.title')}</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <Card className="overflow-hidden">
          <div className="relative aspect-[3/4] w-full bg-gradient-to-br from-primary/10 to-primary/30">
            <Image
              src={silhouetteImage.imageUrl}
              alt="Silhouette of a footballer"
              data-ai-hint={silhouetteImage.imageHint}
              fill
              className="object-contain saturate-0 brightness-50 contrast-150 drop-shadow-[0_2px_5px_rgba(0,0,0,0.5)]"
              priority
            />
          </div>
        </Card>

        {isCorrect === null && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <FormField
                control={form.control}
                name="guess"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">{t('silhouette.guessPlaceholder')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('silhouette.guessPlaceholder')} {...field} className="text-center text-lg h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" size="lg">{t('silhouette.submitGuess')}</Button>
            </form>
          </Form>
        )}

        {isCorrect !== null && (
          <div className="mt-6 text-center">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-2xl">
                  {isCorrect ? t('silhouette.youGotIt') : t('silhouette.niceTry')}
                </CardTitle>
                <CardDescription>
                  {t('silhouette.playerWas', { playerName: footballer.name })}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                 <Button onClick={handleNextPlayer} className="w-full" size="lg">{t('silhouette.nextPlayer')}</Button>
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
            {t('silhouette.getClue', { clueLevel })}
          </Button>

          {clue && (
            <Alert className="bg-accent/5 border-accent/20">
              <Lightbulb className="h-4 w-4 text-accent" />
              <AlertTitle className="text-accent font-headline">{t('clue.smartClue')}</AlertTitle>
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

export default withAuth(SilhouetteSoccerPage);
