'use client';

import {
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AppLogo } from '@/components/icons';
import { useAuth, useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(true);
  const { t } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    if (auth) {
      getRedirectResult(auth)
        .then(async (result) => {
          if (result) {
            // User successfully signed in via redirect.
            const user = result.user;
            const userRef = doc(firestore, 'users', user.uid);
            const userData = {
              id: user.uid,
              displayName: user.displayName,
              email: user.email,
              photoURL: user.photoURL,
              creationTimestamp: serverTimestamp(),
            };
            
            await setDoc(userRef, userData, { merge: true }).catch((error) => {
              const permissionError = new FirestorePermissionError({
                  path: userRef.path,
                  operation: 'write',
                  requestResourceData: userData
              });
              errorEmitter.emit('permission-error', permissionError);
            });
            
            router.replace('/');
          } else {
            // No redirect result, user has either just arrived or is already logged in.
            setIsProcessing(false);
          }
        })
        .catch((error) => {
          console.error('Error during Google sign-in redirect:', error);
          toast({
              variant: "destructive",
              title: "Sign-In Failed",
              description: "An unexpected error occurred during sign-in. Please try again.",
          });
          setIsProcessing(false);
        });
    }
  }, [auth, firestore, router, toast]);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace('/');
    }
  }, [user, isUserLoading, router]);

  const handleGoogleSignIn = async () => {
    setIsProcessing(true);
    const provider = new GoogleAuthProvider();
    // This will navigate away, the result is handled by getRedirectResult in the useEffect.
    await signInWithRedirect(auth, provider);
  };

  if (isUserLoading || isProcessing || user) {
    return (
      <div className="flex h-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <AppLogo className="mx-auto mb-4 h-16 w-16" />
          <CardTitle className="font-headline text-3xl">{t('login.welcome')}</CardTitle>
          <CardDescription>
            {t('login.signInMessage')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={handleGoogleSignIn}
          >
            {t('login.signInButton')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
