'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ArrowLeft, BarChart2, Award, Star, LogOut } from 'lucide-react';
import Link from 'next/link';
import { withAuth } from '@/components/auth/with-auth';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const userStats = [
  { name: 'Total Wins', value: '128', icon: Award },
  { name: 'Win Rate', value: '62%', icon: BarChart2 },
  { name: 'Current Rank', value: '#1,204', icon: Star },
];

const performanceData = [
  { name: 'Silhouette', wins: 40 },
  { name: 'Stat Detective', wins: 65 },
  { name: 'Face-off', wins: 23 },
];

function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const getJoinDate = () => {
    if (user?.metadata.creationTime) {
      const date = new Date(user.metadata.creationTime);
      return `Joined ${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`;
    }
    return '';
  };


  return (
    <div className="flex h-full flex-col bg-background">
      <header className="flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
          <h1 className="font-headline text-xl font-bold">Your Profile</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={handleSignOut}>
          <LogOut />
          <span className="sr-only">Sign Out</span>
        </Button>
      </header>
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="flex flex-col items-center gap-4">
          <Avatar className="h-24 w-24 border-4 border-primary">
            <AvatarImage
              src={user?.photoURL || undefined}
              alt="User Avatar"
            />
            <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div className="text-center">
            <h2 className="font-headline text-2xl font-bold">{user?.displayName}</h2>
            <p className="text-muted-foreground">{getJoinDate()}</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4">
          {userStats.map((stat) => (
            <Card key={stat.name} className="text-center">
              <CardHeader className="p-4">
                <stat.icon className="mx-auto h-6 w-6 text-primary" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="font-headline">Performance</CardTitle>
            <CardDescription>Your wins per game mode</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                  <XAxis dataKey="name" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: 'var(--radius)',
                    }}
                  />
                  <Bar dataKey="wins" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default withAuth(ProfilePage);
