'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AppLogo } from '@/components/icons';
import { Image, List, Swords } from 'lucide-react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const gameModes = [
  {
    title: 'Silhouette Soccer',
    description: 'Guess the player from just their shadow.',
    href: '/silhouette-soccer',
    icon: <Image className="size-8 text-primary" />,
  },
  {
    title: 'Stat Detective',
    description: 'Identify the footballer by their stats.',
    href: '/stat-detective',
    icon: <List className="size-8 text-primary" />,
  },
  {
    title: 'Footballer Face-off',
    description: 'Challenge others in a 1v1 showdown.',
    href: '/face-off',
    icon: <Swords className="size-8 text-primary" />,
  },
];

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);
  
  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-col items-center justify-center p-8 text-center">
        <AppLogo className="mb-4 h-20 w-20" />
        <h1 className="font-headline text-4xl font-bold tracking-tighter">
          Pixel Soccer Showdown
        </h1>
        <p className="mt-2 text-muted-foreground">
          Choose your challenge and prove you're the ultimate fan!
        </p>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <div className="grid gap-6">
          {gameModes.map((mode) => (
            <Card
              key={mode.title}
              className="group transform-gpu transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/20"
            >
              <Link href={mode.href} className="block h-full">
                <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                  {mode.icon}
                  <CardTitle className="font-headline text-2xl">
                    {mode.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{mode.description}</p>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </main>

      <footer className="p-4 text-center text-sm text-muted-foreground">
        <p>Ready to climb the ranks?</p>
      </footer>
    </div>
  );
}
