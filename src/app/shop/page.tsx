'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Palette, Star, CheckCircle2, ShoppingCart, User, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage, useTheme } from '@/context/language-context';
import { withAuth } from '@/components/auth/with-auth';
import { useUser, useFirestore, useDoc, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, updateDoc, arrayUnion, increment } from 'firebase/firestore';
import type { PlayerStatistic } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type ShopItem = {
    id: string;
    name: string;
    price: number;
    icon: React.ElementType;
    type: 'theme' | 'avatar' | 'consumable';
    imageUrl?: string;
    imageHint?: string;
    amount?: number;
};


function ShopPage() {
    const { t } = useLanguage();
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();

    const playerStatsQuery = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'playerStatistics', user.uid);
    }, [firestore, user]);
    const { data: userStat, isLoading: isStatsLoading } = useDoc<PlayerStatistic>(playerStatsQuery);

    const userQuery = useMemoFirebase(() => {
        if(!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const shopItems: ShopItem[] = [
        {
            id: 'theme-golden-goal',
            name: t('shop.theme.golden'),
            price: 1000,
            icon: Palette,
            type: 'theme',
        },
        {
            id: 'avatar-pixel-pro',
            name: t('shop.avatar.pixel'),
            price: 500,
            icon: User,
            type: 'avatar',
            imageUrl: PlaceHolderImages.find(i => i.id === 'avatar-1')?.imageUrl,
            imageHint: 'pixel art avatar'
        },
        {
            id: 'avatar-legend',
            name: t('shop.avatar.legend'),
            price: 750,
            icon: User,
            type: 'avatar',
            imageUrl: PlaceHolderImages.find(i => i.id === 'avatar-2')?.imageUrl,
            imageHint: 'legendary avatar'
        },
         {
            id: 'clue-pack-5',
            name: t('shop.cluePack'),
            price: 50,
            icon: Lightbulb,
            type: 'consumable',
            amount: 5,
        },
    ];

    const handlePurchase = async (item: ShopItem) => {
        if (!user || !userStat || !playerStatsQuery) return;

        if ((userStat.coins || 0) < item.price) {
            toast({
                variant: 'destructive',
                title: t('shop.insufficientCoins'),
            });
            return;
        }

        const statRef = playerStatsQuery;
        
        let updates: any = {
            coins: increment(-item.price),
        };

        if(item.type === 'theme') {
            updates.purchasedThemes = arrayUnion(item.id);
        } else if (item.type === 'avatar') {
            updates.purchasedAvatars = arrayUnion(item.imageUrl);
        } else if (item.type === 'consumable' && item.id.startsWith('clue-pack')) {
            updates.purchasedClues = increment(item.amount || 0);
        }

        updateDoc(statRef, updates).then(() => {
            toast({
                title: t('shop.purchaseSuccess'),
            });
        }).catch(async (error) => {
             const permissionError = new FirestorePermissionError({
                path: statRef.path,
                operation: 'update',
                requestResourceData: updates
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    };

    const handleEquip = async (item: ShopItem) => {
        if (!user || !userQuery) return;

        if(item.type === 'theme') {
            setTheme(item.id);
        } else if (item.type === 'avatar' && item.imageUrl) {
            updateDoc(userQuery, {
                photoURL: item.imageUrl
            }).then(() => {
                 toast({
                    title: 'Profile picture updated!',
                });
            }).catch(async (error) => {
                const permissionError = new FirestorePermissionError({
                    path: userQuery.path,
                    operation: 'update',
                    requestResourceData: { photoURL: item.imageUrl }
                });
                errorEmitter.emit('permission-error', permissionError);
            });
        }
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

            <main className="flex-1 overflow-y-auto p-4 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                           <ShoppingCart className="h-6 w-6" /> {t('shop.themes')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {shopItems.filter(i => i.type === 'theme').map((item) => {
                             const isPurchased = userStat?.purchasedThemes?.includes(item.id);
                             const isEquipped = theme === item.id;

                             return(
                                <Card key={item.id} className={cn("flex flex-col items-stretch text-center sm:flex-row sm:items-center sm:text-left justify-between p-4 gap-4", isEquipped && "border-primary")}>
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
                                    
                                    <div className="shrink-0">
                                      {isPurchased ? (
                                          isEquipped ? (
                                              <Button disabled variant="outline" className="w-full">
                                                  <CheckCircle2 className="mr-2 h-4 w-4" />
                                                  {t('shop.equipped')}
                                              </Button>
                                          ) : (
                                              <Button onClick={() => handleEquip(item)} className="w-full">
                                                  {t('shop.equip')}
                                              </Button>
                                          )
                                      ) : (
                                          <Button 
                                              onClick={() => handlePurchase(item)} 
                                              disabled={isStatsLoading || (userStat?.coins || 0) < item.price}
                                              className="w-full"
                                          >
                                              {t('shop.buy')}
                                          </Button>
                                      )}
                                    </div>
                                </Card>
                             )
                        })}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                           <User className="h-6 w-6" /> {t('shop.avatars')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                        {shopItems.filter(i => i.type === 'avatar').map((item) => {
                             const isPurchased = userStat?.purchasedAvatars?.includes(item.imageUrl!);
                             const isEquipped = user?.photoURL === item.imageUrl;

                             return(
                                <Card key={item.id} className={cn("flex flex-col items-center p-4 gap-4", isEquipped && "border-primary")}>
                                     <Image src={item.imageUrl!} alt={item.name} width={80} height={80} className="rounded-full border-4 border-muted" data-ai-hint={item.imageHint} />
                                     <div className="text-center">
                                        <p className="font-bold">{item.name}</p>
                                        <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                                            <Star className="h-4 w-4 text-yellow-500" />
                                            <span>{item.price}</span>
                                        </div>
                                    </div>
                                    
                                    {isPurchased ? (
                                        isEquipped ? (
                                            <Button disabled variant="outline" className="w-full">
                                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                                {t('shop.equipped')}
                                            </Button>
                                        ) : (
                                            <Button onClick={() => handleEquip(item)} className="w-full">
                                                {t('shop.equip')}
                                            </Button>
                                        )
                                    ) : (
                                        <Button 
                                            onClick={() => handlePurchase(item)} 
                                            disabled={isStatsLoading || (userStat?.coins || 0) < item.price}
                                            className="w-full"
                                        >
                                            {t('shop.buy')}
                                        </Button>
                                    )}
                                </Card>
                             )
                        })}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                           <Lightbulb className="h-6 w-6" /> {t('shop.consumables')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {shopItems.filter(i => i.type === 'consumable').map((item) => {
                             return(
                                <Card key={item.id} className="flex flex-col items-stretch text-center sm:flex-row sm:items-center sm:text-left justify-between p-4 gap-4">
                                     <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-lg bg-accent/10">
                                          <item.icon className="h-8 w-8 text-accent" />
                                        </div>
                                        <div>
                                            <p className="font-bold">{item.name}</p>
                                            <div className="flex items-center justify-center sm:justify-start gap-1 text-sm text-muted-foreground">
                                                <Star className="h-4 w-4 text-yellow-500" />
                                                <span>{item.price}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="shrink-0">
                                      <Button 
                                          onClick={() => handlePurchase(item)} 
                                          disabled={isStatsLoading || (userStat?.coins || 0) < item.price}
                                          className="w-full"
                                      >
                                          {t('shop.buy')}
                                      </Button>
                                    </div>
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
