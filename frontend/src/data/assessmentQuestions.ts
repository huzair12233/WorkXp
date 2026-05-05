export type Track = 'SoftwareDev' | 'UIUXDesign' | 'DataAnalysis' | 'ProductManagement';

export interface Question {
  id: number;
  track: Track;
  text: string;
  options: string[];
  correctIndex: number;
}

export const assessmentQuestions: Question[] = [
  // ── SoftwareDev ──────────────────────────────────────────────────────────
  {
    id: 1,
    track: 'SoftwareDev',
    text: 'What does the "O" in SOLID principles stand for?',
    options: [
      'Object Composition',
      'Open/Closed Principle',
      'Overloading Restriction',
      'Ownership Isolation',
    ],
    correctIndex: 1,
  },
  {
    id: 2,
    track: 'SoftwareDev',
    text: 'Which HTTP status code indicates a resource was successfully created?',
    options: ['200 OK', '204 No Content', '201 Created', '202 Accepted'],
    correctIndex: 2,
  },
  {
    id: 3,
    track: 'SoftwareDev',
    text: 'What is the time complexity of a binary search on a sorted array of n elements?',
    options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'],
    correctIndex: 2,
  },
  {
    id: 4,
    track: 'SoftwareDev',
    text: 'In Git, which command integrates changes from one branch into another without creating a merge commit?',
    options: ['git merge', 'git rebase', 'git cherry-pick', 'git stash'],
    correctIndex: 1,
  },
  {
    id: 5,
    track: 'SoftwareDev',
    text: 'Which design pattern ensures only one instance of a class exists in an application?',
    options: ['Factory', 'Observer', 'Singleton', 'Strategy'],
    correctIndex: 2,
  },

  // ── UIUXDesign ───────────────────────────────────────────────────────────
  {
    id: 6,
    track: 'UIUXDesign',
    text: 'What is the primary purpose of a user persona in UX design?',
    options: [
      'To document technical requirements',
      'To represent a fictional but realistic user archetype',
      'To define the color palette for the product',
      'To map database entities to UI components',
    ],
    correctIndex: 1,
  },
  {
    id: 7,
    track: 'UIUXDesign',
    text: 'Which accessibility guideline level (WCAG 2.1) is the minimum legal standard in most jurisdictions?',
    options: ['Level A', 'Level AA', 'Level AAA', 'Level B'],
    correctIndex: 1,
  },
  {
    id: 8,
    track: 'UIUXDesign',
    text: 'In the double diamond design process, what happens in the second "diverge" phase?',
    options: [
      'Problem discovery and user research',
      'Narrowing down to a single problem statement',
      'Generating multiple potential solutions',
      'Shipping the final product',
    ],
    correctIndex: 2,
  },
  {
    id: 9,
    track: 'UIUXDesign',
    text: 'What is the Gestalt principle that explains why users group nearby elements together?',
    options: ['Similarity', 'Proximity', 'Continuity', 'Closure'],
    correctIndex: 1,
  },
  {
    id: 10,
    track: 'UIUXDesign',
    text: 'A/B testing in UX is best used for:',
    options: [
      'Validating architecture decisions',
      'Comparing two design variants to measure which performs better',
      'Debugging JavaScript errors',
      'Setting sprint velocity benchmarks',
    ],
    correctIndex: 1,
  },

  // ── DataAnalysis ─────────────────────────────────────────────────────────
  {
    id: 11,
    track: 'DataAnalysis',
    text: 'Which SQL clause is used to filter results after aggregation?',
    options: ['WHERE', 'FILTER', 'HAVING', 'GROUP BY'],
    correctIndex: 2,
  },
  {
    id: 12,
    track: 'DataAnalysis',
    text: 'What does a correlation coefficient of -1 indicate?',
    options: [
      'No relationship between variables',
      'A perfect positive linear relationship',
      'A perfect negative linear relationship',
      'A non-linear relationship',
    ],
    correctIndex: 2,
  },
  {
    id: 13,
    track: 'DataAnalysis',
    text: 'Which chart type is most appropriate for showing the distribution of a continuous variable?',
    options: ['Pie chart', 'Histogram', 'Scatter plot', 'Stacked bar chart'],
    correctIndex: 1,
  },
  {
    id: 14,
    track: 'DataAnalysis',
    text: 'What does ETL stand for in data engineering?',
    options: [
      'Evaluate, Test, Launch',
      'Extract, Transform, Load',
      'Encode, Transfer, Link',
      'Export, Track, Log',
    ],
    correctIndex: 1,
  },
  {
    id: 15,
    track: 'DataAnalysis',
    text: 'Which Python library is most commonly used for data manipulation with DataFrames?',
    options: ['NumPy', 'Matplotlib', 'Scikit-learn', 'Pandas'],
    correctIndex: 3,
  },

  // ── ProductManagement ────────────────────────────────────────────────────
  {
    id: 16,
    track: 'ProductManagement',
    text: 'What framework is used to prioritize features based on Impact, Confidence, and Effort?',
    options: ['RICE scoring', 'ICE scoring', 'MoSCoW method', 'Kano model'],
    correctIndex: 1,
  },
  {
    id: 17,
    track: 'ProductManagement',
    text: 'A "North Star Metric" in product management is best described as:',
    options: [
      'The top OKR for the engineering team',
      'A single metric that best captures the core value delivered to users',
      'The revenue target set by the board',
      'A KPI tracked only at launch',
    ],
    correctIndex: 1,
  },
  {
    id: 18,
    track: 'ProductManagement',
    text: 'In the Jobs-To-Be-Done framework, a "job" refers to:',
    options: [
      'A task in the engineering backlog',
      'A role on the product team',
      'The underlying goal a user is trying to accomplish',
      'A feature request from a stakeholder',
    ],
    correctIndex: 2,
  },
  {
    id: 19,
    track: 'ProductManagement',
    text: 'What is the purpose of a product roadmap?',
    options: [
      'To list every bug and its severity',
      'To communicate the vision, direction, and priorities over time',
      'To track daily standups',
      'To define the technical architecture of the product',
    ],
    correctIndex: 1,
  },
  {
    id: 20,
    track: 'ProductManagement',
    text: 'Which agile ceremony is specifically designed for continuous process improvement?',
    options: ['Sprint planning', 'Daily standup', 'Sprint retrospective', 'Backlog refinement'],
    correctIndex: 2,
  },
];

export function getQuestionsForTrack(track: Track): Question[] {
  return assessmentQuestions.filter((q) => q.track === track);
}

export function calculateLevel(correctAnswers: number): number {
  if (correctAnswers <= 5) return 1;
  if (correctAnswers <= 10) return 2;
  if (correctAnswers <= 15) return 3;
  if (correctAnswers <= 18) return 4;
  return 5;
}
