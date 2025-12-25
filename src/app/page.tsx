'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AppLogo } from '@/components/icons';
import { HelpCircle, List, Swords } from 'lucide-react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useLanguage } from '@/context/language-context';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { t } = useLanguage();

  const gameModes = [
    {
      title: t('game.club-guessr.title'),
      href: '/club-guessr',
      icon: <HelpCircle className="size-8 text-primary" />,
    },
    {
      title: t('game.stat-detective.title'),
      href: '/stat-detective',
      icon: <List className="size-8 text-primary" />,
    },
    {
      title: t('game.face-off.title'),
      href: '/face-off',
      icon: <Swords className="size-8 text-primary" />,
    },
  ];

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
          {t('app.title')}
        </h1>
      </header>

      <main className="flex-1 overflow-y-auto px-4">
        <div className="grid gap-4">
          {gameModes.map((mode) => (
            <Card
              key={mode.title}
              className="group transform-gpu transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/20"
            >
              <Link href={mode.href} className="block h-full">
                <CardHeader className="flex flex-row items-center justify-center gap-4 p-6 text-center">
                  {mode.icon}
                  <CardTitle className="font-headline text-2xl">
                    {mode.title}
                  </CardTitle>
                </CardHeader>
              </Link>
            </Card>
          ))}
        </div>
      </main>

    </div>
  );
}
