'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Palette, Star, CheckCircle2, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage, useTheme } from '@/context/language-context';
import { withAuth } from '@/components/auth/with-auth';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc, arrayUnion, increment } from 'firebase/firestore';
import type { PlayerStatistic } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';


function ShopPage() {
    const { t } = useLanguage();
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();

    const playerStatsQuery = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'users', user.uid, 'playerStatistics');
    }, [firestore, user]);
    const { data: playerStats } = useCollection<PlayerStatistic>(playerStatsQuery);
    const userStat = playerStats?.[0] ?? null;

    const shopItems = [
        {
            id: 'theme-golden-goal',
            name: t('shop.theme.golden'),
            price: 1000,
            icon: Palette,
            type: 'theme',
        },
    ];

    const handlePurchase = async (itemId: string, price: number) => {
        if (!user || !userStat) return;

        if ((userStat.coins || 0) < price) {
            toast({
                variant: 'destructive',
                title: t('shop.insufficientCoins'),
            });
            return;
        }

        const statRef = doc(firestore, 'users', user.uid, 'playerStatistics', userStat.id);
        
        await updateDoc(statRef, {
            coins: increment(-price),
            purchasedThemes: arrayUnion(itemId)
        });

        toast({
            title: t('shop.purchaseSuccess'),
        });
    };

    const handleEquip = (themeId: string) => {
        setTheme(themeId);
    };

    return (
        <div className="flex h-full flex-col">
            <header className="flex items-center gap-4 border-b p-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/">
                        <ArrowLeft />
                        <span className="sr-only">Back</span>
                    </Link>
                </Button>
                <h1 className="font-headline text-xl font-bold">{t('shop.title')}</h1>
            </header>

            <main className="flex-1 overflow-y-auto p-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                           <ShoppingCart className="h-6 w-6" /> {t('shop.themes')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {shopItems.map((item) => {
                             const isPurchased = userStat?.purchasedThemes?.includes(item.id);
                             const isEquipped = theme === item.id;

                             return(
                                <Card key={item.id} className={cn("flex flex-col md:flex-row items-center justify-between p-4 gap-4", isEquipped && "border-primary")}>
                                     <div className="flex items-center gap-4">
                                        <div className={cn("p-3 rounded-lg", item.id === 'theme-golden-goal' ? 'bg-yellow-400/20' : 'bg-muted')}>
                                          <item.icon className={cn("h-8 w-8", item.id === 'theme-golden-goal' ? 'text-yellow-500' : 'text-primary')} />
                                        </div>
                                        <div>
                                            <p className="font-bold">{item.name}</p>
                                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                <Star className="h-4 w-4 text-yellow-500" />
                                                <span>{item.price}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {isPurchased ? (
                                        isEquipped ? (
                                            <Button disabled variant="outline" className="w-full md:w-auto">
                                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                                {t('shop.equipped')}
                                            </Button>
                                        ) : (
                                            <Button onClick={() => handleEquip(item.id)} className="w-full md:w-auto">
                                                {t('shop.equip')}
                                            </Button>
                                        )
                                    ) : (
                                        <Button 
                                            onClick={() => handlePurchase(item.id, item.price)} 
                                            disabled={(userStat?.coins || 0) < item.price}
                                            className="w-full md:w-auto"
                                        >
                                            {t('shop.buy')}
                                        </Button>
                                    )}
                                </Card>
                             )
                        })}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}

export default withAuth(ShopPage);
