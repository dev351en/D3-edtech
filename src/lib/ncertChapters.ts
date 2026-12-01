const classTwo = [
  'A Day at the Beach',
  'Shapes Around Us',
  'Fun with Numbers',
  'Shadow Story (Togalu)',
  'Playing with Lines',
  'Decoration for Festival',
  'Rani’s Gift',
  'Grouping and Sharing',
  'Which Season is it?',
  'Fun at the Fair',
  'Data Handling',
];
const mathsI = [
  'Large Numbers Around Us',
  'Arithmetic Expressions',
  'A Peek Beyond the Point',
  'Expressions Using Letter-Numbers',
  'Parallel and Intersecting Lines',
  'Number Play',
  'A Tale of Three Intersecting Lines',
  'Working with Fractions',
];
const mathsII = [
  'Geometric Twins',
  'Operations with Integers',
  'Finding Common Ground',
  'Another Peek Beyond the Point',
  'Connecting the Dots…',
  'Constructions and Tilings',
  'Finding the Unknown',
];
const science = [
  'The Ever-Evolving World of Science',
  'Exploring Substances: Acidic, Basic, and Neutral',
  'Electricity: Circuits and their Components',
  'The World of Metals and Non-metals',
  'Changes Around Us: Physical and Chemical',
  'Adolescence: A Stage of Growth and Change',
  'Heat Transfer in Nature',
  'Measurement of Time and Motion',
  'Life Processes in Animals',
  'Life Processes in Plants',
  'Light: Shadows and Reflections',
  'Earth, Moon, and the Sun',
];
function chapters(book: string, titles: string[]) {
  return titles.map((title, i) => `${book} · ${i + 1}. ${title}`);
}
export function ncertChapters(grade: number, subject: string) {
  if (grade === 2 && /math/i.test(subject))
    return chapters('Joyful Mathematics', classTwo);
  if (grade === 7 && /math/i.test(subject))
    return [
      ...chapters('Ganita Prakash I', mathsI),
      ...chapters('Ganita Prakash II', mathsII),
    ];
  if (grade === 7 && /science|physics|chemistry/i.test(subject))
    return chapters('Curiosity', science);
  return [];
}
