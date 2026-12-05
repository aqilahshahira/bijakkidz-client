export type Level = 'elementary' | 'middle' | 'high';

export interface SubjectInfo {
  name: string;
  icon: string;
}

export interface LevelInfo {
  id: Level;
  label: string;
  unit: 'Year' | 'Grade'; // elementary school counts Years, high school counts Grades
  years: readonly number[];
  subjects: readonly SubjectInfo[];
}

export const LEVELS: readonly LevelInfo[] = [
  {
    id: 'elementary',
    label: 'Elementary school',
    unit: 'Year',
    years: [1, 2, 3, 4, 5, 6],
    subjects: [
      { name: 'Mathematics', icon: '🔢' },
      { name: 'Science', icon: '🔬' },
      { name: 'English', icon: '📖' },
      { name: 'Social Studies', icon: '🌏' },
      { name: 'Art', icon: '🎨' },
    ],
  },
  {
    id: 'middle',
    label: 'Middle school',
    unit: 'Grade',
    years: [7, 8, 9],
    subjects: [
      { name: 'Mathematics', icon: '➗' },
      { name: 'Science', icon: '🔬' },
      { name: 'English', icon: '📖' },
      { name: 'Social Studies', icon: '🌏' },
      { name: 'Art', icon: '🎨' },
    ],
  },
  {
    id: 'high',
    label: 'High school',
    unit: 'Grade',
    years: [10, 11, 12],
    subjects: [
      { name: 'Mathematics', icon: '📐' },
      { name: 'Physics', icon: '⚛️' },
      { name: 'Chemistry', icon: '🧪' },
      { name: 'Biology', icon: '🧬' },
      { name: 'English', icon: '📖' },
      { name: 'History', icon: '🏛️' },
    ],
  },
];

export function levelInfo(level: Level): LevelInfo {
  return LEVELS.find((l) => l.id === level) ?? LEVELS[0];
}

export function parseLevel(value: string | null | undefined): Level {
  return value === 'high' || value === 'middle' ? value : 'elementary';
}

// Falls back to the first year of the level when the address holds something else.
export function parseYear(level: Level, value: string | null | undefined): number {
  const years = levelInfo(level).years;
  const n = Number(value);
  return years.includes(n) ? n : years[0];
}

// "Year 3" or "Grade 10".
export function yearLabel(level: Level, year: number): string {
  return `${levelInfo(level).unit} ${year}`;
}

export function subjectIcon(name: string, level: Level = 'elementary'): string {
  return levelInfo(level).subjects.find((s) => s.name === name)?.icon ?? '📚';
}
