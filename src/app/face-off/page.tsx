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
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { footballers } from '@/lib/data';
import { withAuth } from '@/components/auth/with-auth';
import { useUser } from '@/firebase';
import { useLanguage } from '@/context/language-context';

const PlayerCard = ({ name, score, avatarUrl, isUser, avatarHint }: { name: string; score: number; avatarUrl: string; isUser?: boolean; avatarHint?: string; }) => {
  const { t } = useLanguage();
  return (
    <div className={cn("flex items-center gap-3", isUser ? "flex-row-reverse" : "")}>
      <Avatar>
        <AvatarImage src={avatarUrl} data-ai-hint={avatarHint} />
        <AvatarFallback>{name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className={cn("flex flex-col", isUser ? "text-right" : "text-left")}>
        <p className="font-bold">{name}</p>
        <p className="text-sm text-muted-foreground">{t('faceOff.score')}: {score}</p>
      </div>
    </div>
  );
};

function FaceOffPage() {
  const { user } = useUser();
  const [timeLeft, setTimeLeft] = useState(100);
  const [messages, setMessages] = useState([
    { text: 'Match starting! First question in 3...', by: 'system' },
  ]);
  const { t } = useLanguage();

  useEffect(() => {
    setMessages([{ text: t('faceOff.matchStarting'), by: 'system' }])
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 150);
    return () => clearInterval(timer);
  }, [t]);

  const player1Avatar = user?.photoURL;
  const player2Avatar = PlaceHolderImages.find((img) => img.id === 'avatar-2');
  const questionImage = PlaceHolderImages.find(img => img.id === footballers[1].silhouetteImageUrlId);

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
            <PlayerCard name={user?.displayName || 'You'} score={120} avatarUrl={player1Avatar || ''} isUser />
            <p className="font-headline text-2xl text-muted-foreground">{t('faceOff.vs')}</p>
            <PlayerCard name="RivalPlayer" score={100} avatarUrl={player2Avatar?.imageUrl || ''} avatarHint={player2Avatar?.imageHint} />
          </div>
          <Progress value={timeLeft} className="mt-4 h-2" />
        </div>

        <div className="flex-1 overflow-y-auto p-4">
            <Card className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="font-headline text-center">{t('faceOff.whoIsThis')}</CardTitle>
                </CardHeader>
                <CardContent>
                    {questionImage ? (
                         <div className="relative aspect-[4/3] w-full bg-muted">
                            <Image
                            src={questionImage.imageUrl}
                            alt="Silhouette of a footballer"
                            data-ai-hint={questionImage.imageHint}
                            fill
                            className="object-contain brightness-0"
                            />
                        </div>
                    ) : <Loader2 className="w-full h-32 animate-spin text-primary" />}
                   
                </CardContent>
            </Card>
        </div>

        <div className="mt-auto border-t bg-card/80 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Input
              type="text"
              placeholder={t('faceOff.guessPlaceholder')}
              className="flex-1"
            />
            <Button type="submit" size="icon" className="shrink-0 bg-accent hover:bg-accent/90">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default withAuth(FaceOffPage);
