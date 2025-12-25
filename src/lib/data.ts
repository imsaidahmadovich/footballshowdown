export type Stat = {
    label: 'Height' | 'Weight' | 'Career Goals' | 'Club';
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
};

export type PlayerStatistic = {
  id: string;
  userId: string;
  silhouetteSoccerGamesPlayed?: number;
  silhouetteSoccerGamesWon?: number;
  statDetectiveGamesPlayed?: number;
  statDetectiveGamesWon?: number;
  footballerFaceoffGamesPlayed?: number;
  footballerFaceoffGamesWon?: number;
  totalScore?: number;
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
  { id: 9, name: 'Zinedine Zidane', stats: { height: '185cm', weight: '80kg', careerGoals: 125, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-9', portraitImageUrlId: 'portrait-9' },
  { id: 10, name: 'Ronaldo Nazario', stats: { height: '183cm', weight: '90kg', careerGoals: 414, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-10', portraitImageUrlId: 'portrait-10' },
  { id: 11, name: 'Ronaldinho', stats: { height: '181cm', weight: '80kg', careerGoals: 313, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-11', portraitImageUrlId: 'portrait-11' },
  { id: 12, name: 'Pele', stats: { height: '173cm', weight: '73kg', careerGoals: 767, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-12', portraitImageUrlId: 'portrait-12' },
  { id: 13, name: 'Diego Maradona', stats: { height: '165cm', weight: '70kg', careerGoals: 345, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-13', portraitImageUrlId: 'portrait-13' },
  { id: 14, name: 'Johan Cruyff', stats: { height: '180cm', weight: '75kg', careerGoals: 425, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-14', portraitImageUrlId: 'portrait-14' },
  { id: 15, name: 'Franz Beckenbauer', stats: { height: '181cm', weight: '76kg', careerGoals: 111, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-15', portraitImageUrlId: 'portrait-15' },
  { id: 16, name: 'Michel Platini', stats: { height: '179cm', weight: '73kg', careerGoals: 353, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-16', portraitImageUrlId: 'portrait-16' },
  { id: 17, name: 'Gerd Müller', stats: { height: '176cm', weight: '78kg', careerGoals: 735, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-17', portraitImageUrlId: 'portrait-17' },
  { id: 18, name: 'Alfredo Di Stéfano', stats: { height: '178cm', weight: '76kg', careerGoals: 510, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-18', portraitImageUrlId: 'portrait-18' },
  { id: 19, name: 'Ferenc Puskás', stats: { height: '172cm', weight: '75kg', careerGoals: 746, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-19', portraitImageUrlId: 'portrait-19' },
  { id: 20, name: 'Lev Yashin', stats: { height: '189cm', weight: '82kg', careerGoals: 0, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-20', portraitImageUrlId: 'portrait-20' },
  { id: 21, name: 'Eusébio', stats: { height: '175cm', weight: '73kg', careerGoals: 623, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-21', portraitImageUrlId: 'portrait-21' },
  { id: 22, name: 'George Best', stats: { height: '175cm', weight: '65kg', careerGoals: 257, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-22', portraitImageUrlId: 'portrait-22' },
  { id: 23, name: 'Bobby Charlton', stats: { height: '173cm', weight: '72kg', careerGoals: 309, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-23', portraitImageUrlId: 'portrait-23' },
  { id: 24, name: 'Paolo Maldini', stats: { height: '186cm', weight: '85kg', careerGoals: 33, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-24', portraitImageUrlId: 'portrait-24' },
  { id: 25, name: 'Franco Baresi', stats: { height: '176cm', weight: '70kg', careerGoals: 17, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-25', portraitImageUrlId: 'portrait-25' },
  { id: 26, name: 'Cafu', stats: { height: '176cm', weight: '75kg', careerGoals: 23, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-26', portraitImageUrlId: 'portrait-26' },
  { id: 27, name: 'Roberto Carlos', stats: { height: '168cm', weight: '70kg', careerGoals: 102, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-27', portraitImageUrlId: 'portrait-27' },
  { id: 28, name: 'Zlatan Ibrahimović', stats: { height: '195cm', weight: '95kg', careerGoals: 573, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-28', portraitImageUrlId: 'portrait-28' },
  { id: 29, name: 'Thierry Henry', stats: { height: '188cm', weight: '83kg', careerGoals: 411, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-29', portraitImageUrlId: 'portrait-29' },
  { id: 30, name: 'Dennis Bergkamp', stats: { height: '183cm', weight: '78kg', careerGoals: 303, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-30', portraitImageUrlId: 'portrait-30' },
  { id: 31, name: 'Patrick Vieira', stats: { height: '193cm', weight: '83kg', careerGoals: 57, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-31', portraitImageUrlId: 'portrait-31' },
  { id: 32, name: 'Roy Keane', stats: { height: '180cm', weight: '76kg', careerGoals: 76, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-32', portraitImageUrlId: 'portrait-32' },
  { id: 33, name: 'Paul Scholes', stats: { height: '168cm', weight: '70kg', careerGoals: 155, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-33', portraitImageUrlId: 'portrait-33' },
  { id: 34, name: 'Ryan Giggs', stats: { height: '179cm', weight: '71kg', careerGoals: 168, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-34', portraitImageUrlId: 'portrait-34' },
  { id: 35, name: 'David Beckham', stats: { height: '183cm', weight: '76kg', careerGoals: 146, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-35', portraitImageUrlId: 'portrait-35' },
  { id: 36, name: 'Steven Gerrard', stats: { height: '183cm', weight: '83kg', careerGoals: 212, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-36', portraitImageUrlId: 'portrait-36' },
  { id: 37, name: 'Frank Lampard', stats: { height: '184cm', weight: '89kg', careerGoals: 303, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-37', portraitImageUrlId: 'portrait-37' },
  { id: 38, name: 'John Terry', stats: { height: '187cm', weight: '90kg', careerGoals: 73, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-38', portraitImageUrlId: 'portrait-38' },
  { id: 39, name: 'Didier Drogba', stats: { height: '188cm', weight: '91kg', careerGoals: 368, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-39', portraitImageUrlId: 'portrait-39' },
  { id: 40, name: 'Andrés Iniesta', stats: { height: '171cm', weight: '68kg', careerGoals: 104, club: 'Emirates Club' }, silhouetteImageUrlId: 'silhouette-40', portraitImageUrlId: 'portrait-40' },
  { id: 41, name: 'Xavi Hernandez', stats: { height: '170cm', weight: '68kg', careerGoals: 122, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-41', portraitImageUrlId: 'portrait-41' },
  { id: 42, name: 'Carles Puyol', stats: { height: '178cm', weight: '80kg', careerGoals: 24, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-42', portraitImageUrlId: 'portrait-42' },
  { id: 43, name: 'Sergio Busquets', stats: { height: '189cm', weight: '76kg', careerGoals: 20, club: 'Inter Miami' }, silhouetteImageUrlId: 'silhouette-43', portraitImageUrlId: 'portrait-43' },
  { id: 44, name: 'Gerard Piqué', stats: { height: '194cm', weight: '85kg', careerGoals: 68, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-44', portraitImageUrlId: 'portrait-44' },
  { id: 45, name: 'Sergio Ramos', stats: { height: '184cm', weight: '82kg', careerGoals: 141, club: 'Sevilla' }, silhouetteImageUrlId: 'silhouette-45', portraitImageUrlId: 'portrait-45' },
  { id: 46, name: 'Iker Casillas', stats: { height: '185cm', weight: '84kg', careerGoals: 0, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-46', portraitImageUrlId: 'portrait-46' },
  { id: 47, name: 'Manuel Neuer', stats: { height: '193cm', weight: '93kg', careerGoals: 0, club: 'Bayern Munich' }, silhouetteImageUrlId: 'silhouette-47', portraitImageUrlId: 'portrait-47' },
  { id: 48, name: 'Gianluigi Buffon', stats: { height: '192cm', weight: '92kg', careerGoals: 0, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-48', portraitImageUrlId: 'portrait-48' },
  { id: 49, name: 'Oliver Kahn', stats: { height: '188cm', weight: '91kg', careerGoals: 0, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-49', portraitImageUrlId: 'portrait-49' },
  { id: 50, name: 'Peter Schmeichel', stats: { height: '193cm', weight: '92kg', careerGoals: 11, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-50', portraitImageUrlId: 'portrait-50' },
  { id: 51, name: 'Edwin van der Sar', stats: { height: '197cm', weight: '83kg', careerGoals: 1, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-51', portraitImageUrlId: 'portrait-51' },
  { id: 52, name: 'Petr Čech', stats: { height: '196cm', weight: '90kg', careerGoals: 0, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-52', portraitImageUrlId: 'portrait-52' },
  { id: 53, name: 'Fabio Cannavaro', stats: { height: '176cm', weight: '75kg', careerGoals: 16, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-53', portraitImageUrlId: 'portrait-53' },
  { id: 54, name: 'Alessandro Nesta', stats: { height: '187cm', weight: '79kg', careerGoals: 11, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-54', portraitImageUrlId: 'portrait-54' },
  { id: 55, name: 'Lilian Thuram', stats: { height: '185cm', weight: '80kg', careerGoals: 17, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-55', portraitImageUrlId: 'portrait-55' },
  { id: 56, name: 'Marcel Desailly', stats: { height: '185cm', weight: '88kg', careerGoals: 43, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-56', portraitImageUrlId: 'portrait-56' },
  { id: 57, name: 'Laurent Blanc', stats: { height: '192cm', weight: '82kg', careerGoals: 153, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-57', portraitImageUrlId: 'portrait-57' },
  { id: 58, name: 'Fernando Hierro', stats: { height: '187cm', weight: '84kg', careerGoals: 163, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-58', portraitImageUrlId: 'portrait-58' },
  { id: 59, name: 'Ruud Gullit', stats: { height: '191cm', weight: '88kg', careerGoals: 233, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-59', portraitImageUrlId: 'portrait-59' },
  { id: 60, name: 'Marco van Basten', stats: { height: '188cm', weight: '80kg', careerGoals: 301, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-60', portraitImageUrlId: 'portrait-60' },
  { id: 61, name: 'Frank Rijkaard', stats: { height: '190cm', weight: '85kg', careerGoals: 104, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-61', portraitImageUrlId: 'portrait-61' },
  { id: 62, name: 'Lothar Matthäus', stats: { height: '174cm', weight: '71kg', careerGoals: 227, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-62', portraitImageUrlId: 'portrait-62' },
  { id: 63, name: 'Jürgen Klinsmann', stats: { height: '181cm', weight: '77kg', careerGoals: 299, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-63', portraitImageUrlId: 'portrait-63' },
  { id: 64, name: 'Karl-Heinz Rummenigge', stats: { height: '182cm', weight: '79kg', careerGoals: 309, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-64', portraitImageUrlId: 'portrait-64' },
  { id: 65, name: 'Hristo Stoichkov', stats: { height: '178cm', weight: '76kg', careerGoals: 301, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-65', portraitImageUrlId: 'portrait-65' },
  { id: 66, name: 'Gheorghe Hagi', stats: { height: '174cm', weight: '72kg', careerGoals: 283, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-66', portraitImageUrlId: 'portrait-66' },
  { id: 67, name: 'Michael Laudrup', stats: { height: '183cm', weight: '78kg', careerGoals: 167, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-67', portraitImageUrlId: 'portrait-67' },
  { id: 68, name: 'Brian Laudrup', stats: { height: '186cm', weight: '80kg', careerGoals: 129, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-68', portraitImageUrlId: 'portrait-68' },
  { id: 69, name: 'Roberto Baggio', stats: { height: '174cm', weight: '73kg', careerGoals: 318, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-69', portraitImageUrlId: 'portrait-69' },
  { id: 70, name: 'Alessandro Del Piero', stats: { height: '174cm', weight: '73kg', careerGoals: 346, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-70', portraitImageUrlId: 'portrait-70' },
  { id: 71, name: 'Francesco Totti', stats: { height: '180cm', weight: '82kg', careerGoals: 307, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-71', portraitImageUrlId: 'portrait-71' },
  { id: 72, name: 'Gabriel Batistuta', stats: { height: '185cm', weight: '78kg', careerGoals: 356, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-72', portraitImageUrlId: 'portrait-72' },
  { id: 73, name: 'Hernán Crespo', stats: { height: '184cm', weight: '81kg', careerGoals: 323, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-73', portraitImageUrlId: 'portrait-73' },
  { id: 74, name: 'Pavel Nedvěd', stats: { height: '177cm', weight: '73kg', careerGoals: 178, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-74', portraitImageUrlId: 'portrait-74' },
  { id: 75, name: 'Andriy Shevchenko', stats: { height: '183cm', weight: '73kg', careerGoals: 373, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-75', portraitImageUrlId: 'portrait-75' },
  { id: 76, name: 'Kaká', stats: { height: '186cm', weight: '82kg', careerGoals: 237, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-76', portraitImageUrlId: 'portrait-76' },
  { id: 77, name: 'Luís Figo', stats: { height: '180cm', weight: '75kg', careerGoals: 176, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-77', portraitImageUrlId: 'portrait-77' },
  { id: 78, name: 'Rui Costa', stats: { height: '180cm', weight: '74kg', careerGoals: 110, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-78', portraitImageUrlId: 'portrait-78' },
  { id: 79, name: 'Deco', stats: { height: '174cm', weight: '73kg', careerGoals: 121, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-79', portraitImageUrlId: 'portrait-79' },
  { id: 80, name: 'Clarence Seedorf', stats: { height: '176cm', weight: '80kg', careerGoals: 172, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-80', portraitImageUrlId: 'portrait-80' },
  { id: 81, name: 'Edgar Davids', stats: { height: '169cm', weight: '68kg', careerGoals: 53, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-81', portraitImageUrlId: 'portrait-81' },
  { id: 82, name: 'Jaap Stam', stats: { height: '191cm', weight: '90kg', careerGoals: 19, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-82', portraitImageUrlId: 'portrait-82' },
  { id: 83, name: 'Raúl González', stats: { height: '180cm', weight: '68kg', careerGoals: 432, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-83', portraitImageUrlId: 'portrait-83' },
  { id: 84, name: 'Fernando Morientes', stats: { height: '186cm', weight: '79kg', careerGoals: 250, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-84', portraitImageUrlId: 'portrait-84' },
  { id: 85, name: 'Guti', stats: { height: '183cm', weight: '76kg', careerGoals: 99, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-85', portraitImageUrlId: 'portrait-85' },
  { id: 86, name: 'Míchel Salgado', stats: { height: '174cm', weight: '73kg', careerGoals: 10, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-86', portraitImageUrlId: 'portrait-86' },
  { id: 87, name: 'Christian Vieri', stats: { height: '185cm', weight: '82kg', careerGoals: 259, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-87', portraitImageUrlId: 'portrait-87' },
  { id: 88, name: 'Filippo Inzaghi', stats: { height: '181cm', weight: '74kg', careerGoals: 313, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-88', portraitImageUrlId: 'portrait-88' },
  { id: 89, name: 'David Trezeguet', stats: { height: '190cm', weight: '80kg', careerGoals: 308, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-89', portraitImageUrlId: 'portrait-89' },
  { id: 90, name: 'Michael Owen', stats: { height: '173cm', weight: '70kg', careerGoals: 262, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-90', portraitImageUrlId: 'portrait-90' },
  { id: 91, name: 'Alan Shearer', stats: { height: '183cm', weight: '82kg', careerGoals: 409, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-91', portraitImageUrlId: 'portrait-91' },
  { id: 92, name: 'Ian Wright', stats: { height: '175cm', weight: '73kg', careerGoals: 313, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-92', portraitImageUrlId: 'portrait-92' },
  { id: 93, name: 'Robbie Fowler', stats: { height: '175cm', weight: '73kg', careerGoals: 254, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-93', portraitImageUrlId: 'portrait-93' },
  { id: 94, name: 'Wayne Rooney', stats: { height: '176cm', weight: '83kg', careerGoals: 366, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-94', portraitImageUrlId: 'portrait-94' },
  { id: 95, name: 'Robin van Persie', stats: { height: '183cm', weight: '71kg', careerGoals: 322, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-95', portraitImageUrlId: 'portrait-95' },
  { id: 96, name: 'Ruud van Nistelrooy', stats: { height: '188cm', weight: '80kg', careerGoals: 382, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-96', portraitImageUrlId: 'portrait-96' },
  { id: 97, name: 'Arjen Robben', stats: { height: '180cm', weight: '80kg', careerGoals: 246, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-97', portraitImageUrlId: 'portrait-97' },
  { id: 98, name: 'Wesley Sneijder', stats: { height: '170cm', weight: '67kg', careerGoals: 186, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-98', portraitImageUrlId: 'portrait-98' },
  { id: 99, name: 'Andrea Pirlo', stats: { height: '177cm', weight: '68kg', careerGoals: 115, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-99', portraitImageUrlId: 'portrait-99' },
  { id: 100, name: 'Gennaro Gattuso', stats: { height: '177cm', weight: '77kg', careerGoals: 17, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-100', portraitImageUrlId: 'portrait-100' },
  { id: 101, name: 'Daniele De Rossi', stats: { height: '184cm', weight: '83kg', careerGoals: 87, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-101', portraitImageUrlId: 'portrait-101' },
  { id: 102, name: 'Miroslav Klose', stats: { height: '184cm', weight: '84kg', careerGoals: 332, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-102', portraitImageUrlId: 'portrait-102' },
  { id: 103, name: 'Lukas Podolski', stats: { height: '182cm', weight: '83kg', careerGoals: 323, club: 'Górnik Zabrze' }, silhouetteImageUrlId: 'silhouette-103', portraitImageUrlId: 'portrait-103' },
  { id: 104, name: 'Bastian Schweinsteiger', stats: { height: '183cm', weight: '79kg', careerGoals: 109, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-104', portraitImageUrlId: 'portrait-104' },
  { id: 105, name: 'Philipp Lahm', stats: { height: '170cm', weight: '66kg', careerGoals: 25, club: 'Retired' }, silhouetteImageUrlId: 'silhouette-105', portraitImageUrlId: 'portrait-105' },
  { id: 106, name: 'Thomas Müller', stats: { height: '185cm', weight: '76kg', careerGoals: 310, club: 'Bayern Munich' }, silhouetteImageUrlId: 'silhouette-106', portraitImageUrlId: 'portrait-106' },
  { id: 107, name: 'Robert Lewandowski', stats: { height: '185cm', weight: '81kg', careerGoals: 650, club: 'Barcelona' }, silhouetteImageUrlId: 'silhouette-107', portraitImageUrlId: 'portrait-107' },
  { id: 108, name: 'Erling Haaland', stats: { height: '194cm', weight: '88kg', careerGoals: 260, club: 'Manchester City' }, silhouetteImageUrlId: 'silhouette-108', portraitImageUrlId: 'portrait-108' },
];

export function getRandomFootballer(excludeId?: number): Footballer {
  const available = footballers.filter((f) => f.id !== excludeId);
  if (available.length === 0) return footballers[0];
  const randomIndex = Math.floor(Math.random() * available.length);
  return available[randomIndex];
}
