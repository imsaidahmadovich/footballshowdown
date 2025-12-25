export type Stat = {
    label: 'Height' | 'Weight' | 'Career Goals' | 'Club';
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
};

export type Footballer = {
  id: number;
  name: string;
  stats: {
    height: string;
    weight: string;
    careerGoals: number;
    club: string;
  };
  silhouetteImageUrlId: string;
  portraitImageUrlId: string;
};

export const footballers: Footballer[] = [
  {
    id: 1,
    name: 'Alex Johnson',
    stats: {
      height: '185cm',
      weight: '80kg',
      careerGoals: 250,
      club: 'FC Dynamos',
    },
    silhouetteImageUrlId: 'silhouette-1',
    portraitImageUrlId: 'portrait-1',
  },
  {
    id: 2,
    name: 'Ben Carter',
    stats: {
      height: '178cm',
      weight: '75kg',
      careerGoals: 180,
      club: 'United Strikers',
    },
    silhouetteImageUrlId: 'silhouette-2',
    portraitImageUrlId: 'portrait-2',
  },
  {
    id: 3,
    name: 'Chris Lee',
    stats: {
      height: '192cm',
      weight: '88kg',
      careerGoals: 95,
      club: 'Titans FC',
    },
    silhouetteImageUrlId: 'silhouette-3',
    portraitImageUrlId: 'portrait-3',
  },
  {
    id: 4,
    name: 'Lionel Messi',
    stats: {
      height: '170cm',
      weight: '72kg',
      careerGoals: 837,
      club: 'Inter Miami',
    },
    silhouetteImageUrlId: 'silhouette-4',
    portraitImageUrlId: 'portrait-4',
  },
  {
    id: 5,
    name: 'Cristiano Ronaldo',
    stats: {
      height: '187cm',
      weight: '83kg',
      careerGoals: 895,
      club: 'Al Nassr',
    },
    silhouetteImageUrlId: 'silhouette-5',
    portraitImageUrlId: 'portrait-5',
  },
  {
    id: 6,
    name: 'Neymar Jr',
    stats: {
      height: '175cm',
      weight: '68kg',
      careerGoals: 439,
      club: 'Al Hilal',
    },
    silhouetteImageUrlId: 'silhouette-6',
    portraitImageUrlId: 'portrait-6',
  },
  {
    id: 7,
    name: 'Kylian Mbappé',
    stats: {
      height: '178cm',
      weight: '73kg',
      careerGoals: 330,
      club: 'Real Madrid',
    },
    silhouetteImageUrlId: 'silhouette-7',
    portraitImageUrlId: 'portrait-7',
  },
  {
    id: 8,
    name: 'Mohamed Salah',
    stats: {
      height: '175cm',
      weight: '71kg',
      careerGoals: 357,
      club: 'Liverpool',
    },
    silhouetteImageUrlId: 'silhouette-8',
    portraitImageUrlId: 'portrait-8',
  },
];

export function getRandomFootballer(excludeId?: number): Footballer {
  const available = footballers.filter((f) => f.id !== excludeId);
  if (available.length === 0) return footballers[0];
  const randomIndex = Math.floor(Math.random() * available.length);
  return available[randomIndex];
}
