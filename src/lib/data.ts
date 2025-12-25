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
    name: "Alex Johnson",
    stats: {
      height: "185cm",
      weight: "80kg",
      careerGoals: 250,
      club: "FC Dynamos",
    },
    silhouetteImageUrlId: "silhouette-1",
    portraitImageUrlId: "portrait-1",
  },
  {
    id: 2,
    name: "Ben Carter",
    stats: {
      height: "178cm",
      weight: "75kg",
      careerGoals: 180,
      club: "United Strikers",
    },
    silhouetteImageUrlId: "silhouette-2",
    portraitImageUrlId: "portrait-2",
  },
  {
    id: 3,
    name: "Chris Lee",
    stats: {
      height: "192cm",
      weight: "88kg",
      careerGoals: 95,
      club: "Titans FC",
    },
    silhouetteImageUrlId: "silhouette-3",
    portraitImageUrlId: "portrait-3",
  },
];

export function getRandomFootballer(excludeId?: number): Footballer {
    const available = footballers.filter(f => f.id !== excludeId);
    if (available.length === 0) return footballers[0];
    const randomIndex = Math.floor(Math.random() * available.length);
    return available[randomIndex];
}
