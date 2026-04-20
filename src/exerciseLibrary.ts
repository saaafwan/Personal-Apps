export interface ExerciseInfo {
  name: string;
  description: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  form: string[];
  category: 'Strength' | 'Cardio';
}

export const EXERCISE_LIBRARY: ExerciseInfo[] = [
  {
    name: 'Bench Press',
    description: 'A classic upper body compound exercise performed on a bench.',
    primaryMuscles: ['Chest'],
    secondaryMuscles: ['Triceps', 'Shoulders'],
    form: [
      'Lie flat on a bench with feet firm on the floor.',
      'Grip the bar slightly wider than shoulder-width.',
      'Lower the bar slowly to your mid-chest.',
      'Push the bar back up until arms are fully extended.'
    ],
    category: 'Strength'
  },
  {
    name: 'Squat',
    description: 'The king of lower body exercises, targeting multiple leg muscles.',
    primaryMuscles: ['Quads', 'Glutes'],
    secondaryMuscles: ['Hamstrings', 'Lower Back', 'Core'],
    form: [
      'Stand with feet shoulder-width apart.',
      'Lower your hips back and down as if sitting in a chair.',
      'Keep your chest up and back straight.',
      'Drive back up through your heels.'
    ],
    category: 'Strength'
  },
  {
    name: 'Deadlift',
    description: 'A fundamental pull exercise that builds total body strength.',
    primaryMuscles: ['Back', 'Glutes', 'Hamstrings'],
    secondaryMuscles: ['Forearms', 'Core', 'Traps'],
    form: [
      'Feet hip-width apart, bar over mid-foot.',
      'Bend at hips and knees, grip bar outside legs.',
      'Keep back flat, chest up.',
      'Stand up by driving through feet and pulling the bar close to shins.'
    ],
    category: 'Strength'
  },
  {
    name: 'Pull Up',
    description: 'A bodyweight upper body exercise for building back width.',
    primaryMuscles: ['Lats'],
    secondaryMuscles: ['Biceps', 'Shoulders', 'Core'],
    form: [
      'Hang from a bar with a wide grip (overhand).',
      'Pull yourself up until your chin is over the bar.',
      'Lower yourself back down with control.',
      'Avoid swinging or using momentum.'
    ],
    category: 'Strength'
  },
  {
    name: 'Overhead Press',
    description: 'A compound shoulder exercise performed while standing.',
    primaryMuscles: ['Shoulders'],
    secondaryMuscles: ['Triceps', 'Upper Chest', 'Core'],
    form: [
      'Hold the bar at shoulder height with an overhand grip.',
      'Press the bar directly overhead until arms lock.',
      'Lower the bar back to the starting position with control.',
      'Keep your core tight and avoid leaning back excessively.'
    ],
    category: 'Strength'
  },
  {
    name: 'Running',
    description: 'A high-impact aerobic exercise for cardiovascular health.',
    primaryMuscles: ['Heart', 'Quads', 'Hamstrings', 'Calves'],
    secondaryMuscles: ['Core', 'Glutes'],
    form: [
      'Maintain an upright posture.',
      'Look ahead, not at your feet.',
      'Land softly on the mid-foot.',
      'Swing your arms naturally at your sides.'
    ],
    category: 'Cardio'
  },
  {
    name: 'Cycling',
    description: 'A low-impact cardio exercise that builds leg endurance.',
    primaryMuscles: ['Quads', 'Hamstrings', 'Calves'],
    secondaryMuscles: ['Glutes', 'Core'],
    form: [
      'Adjust saddle height so your leg is slightly bent at the bottom of the stroke.',
      'Maintain a relaxed upper body.',
      'Keep your knees aligned with your feet.',
      'Use a smooth, circular pedaling motion.'
    ],
    category: 'Cardio'
  }
];
