export interface PillarItem {
  title: string;
  description: string;
}

export interface TeamCategoryItem {
  name: string;
  status: 'Activo' | 'En formación';
  description: string;
}

export interface DifferentialItem {
  number: string;
  title: string;
  description: string;
}

export const TEAM_DATA = {
  brandName: 'TITANS FLAG FOOTBALL',
  shortName: 'TITANS',
  pillarsLine: 'Fuerza · Disciplina · Liderazgo',
  heroDescription:
    'Equipo dominicano de Flag Football nacido para competir al más alto nivel, formar atletas íntegros y representar a República Dominicana en torneos nacionales e internacionales.',
  director: 'Roberto Ramirez',
  location: 'Santo Domingo · República Dominicana',
  instagramHandle: '@titans.002',
  instagramUrl: 'https://www.instagram.com/titans.002/',
  story:
    'Titans Flag Football es un proyecto deportivo liderado por Roberto Ramirez en Santo Domingo. Construido desde cero con identidad propia, estructura seria y visión de crecimiento sostenido rumbo al nivel élite e internacional.',

  heroHighlights: [
    'Equipo Mixto activo en cancha',
    'Categorías Masculina y Femenina en formación',
    'Entrenamientos estructurados en Santo Domingo',
    'Proyecto serio con proyección internacional',
  ],

  categories: [
    {
      name: 'Categoría Mixta',
      status: 'Activo',
      description:
        'Nuestro núcleo competitivo actual: ritmo alto, química de juego y base táctica para torneos locales.',
    },
    {
      name: 'Categoría Masculina',
      status: 'En formación',
      description:
        'Estamos desarrollando el roster varonil con entrenamientos enfocados en velocidad, físico y ejecución.',
    },
    {
      name: 'Categoría Femenina',
      status: 'En formación',
      description:
        'Construyendo nuestra división femenil con disciplina, técnica individual y mentalidad competitiva.',
    },
  ] as TeamCategoryItem[],

  pillars: [
    {
      title: 'Fuerza',
      description:
        'Preparación física constante, intensidad en cada jugada y carácter competitivo dentro del campo.',
    },
    {
      title: 'Disciplina',
      description:
        'Compromiso con los entrenamientos, puntualidad, orden táctico y respeto por la camiseta en todo momento.',
    },
    {
      title: 'Liderazgo',
      description:
        'Formamos referentes dentro y fuera del terreno capaces de asumir responsabilidades e inspirar al equipo.',
    },
  ] as PillarItem[],

  mission:
    'Desarrollar atletas competitivos e íntegros en República Dominicana mediante entrenamientos estructurados, cultura de equipo y valores sólidos que trasciendan el deporte.',
  vision:
    'Consolidarnos como una organización referente del Flag Football dominicano, compitiendo al más alto nivel nacional y proyectando talento hacia torneos internacionales.',

  differentials: [
    {
      number: '01',
      title: 'Una cultura de fuerza y disciplina',
      description:
        'Cada sesión de entrenamiento responde a estándares claros de exigencia, respeto y mejora continua.',
    },
    {
      number: '02',
      title: 'Liderazgo con dirección clara',
      description:
        'Gestión deportiva y organizacional alineada para sostener un proyecto serio a largo plazo.',
    },
    {
      number: '03',
      title: 'Formamos personas, no solo jugadores',
      description:
        'Promovemos la responsabilidad, el trabajo en equipo y el crecimiento personal de cada integrante.',
    },
    {
      number: '04',
      title: 'Marca profesional desde el primer día',
      description:
        'Identidad visual sólida, comunicación cuidada y estándares ejecutivos para el equipo.',
    },
    {
      number: '05',
      title: 'Conexión con nuestra comunidad',
      description:
        'Impulsamos el Flag Football en Santo Domingo acercando el deporte a nuevas audiencias y jóvenes.',
    },
    {
      number: '06',
      title: 'Mirada internacional',
      description:
        'Planificación deportiva pensada para medir nuestro nivel en escenarios nacionales y del exterior.',
    },
  ] as DifferentialItem[],

  uniformDescription:
    'Diseñado para proyectar sobriedad, autoridad y rendimiento en cada jugada, integrando nuestra identidad dominicana directamente en el campo.',

  uniformSpecs: [
    {
      title: 'Base negro mate de alto contraste',
      detail:
        'Jersey negro atlético con el emblema Titans en blanco limpio al centro del pecho.',
    },
    {
      title: 'Orgullo Dominicano en manga',
      detail:
        'Parche oficial de la bandera de República Dominicana ubicado en la manga izquierda.',
    },
    {
      title: 'Dorsal atlético personalizable',
      detail:
        'Tipografía de alta legibilidad para apellido y número en la espalda, pensado para transmisiones y fotografía.',
    },
    {
      title: 'Cortes Masculino y Femenino',
      detail:
        'Patronaje ergonómico adaptado a cada división, combinado con short deportivo, licra de compresión y cinturón de flags.',
    },
  ],
} as const;
