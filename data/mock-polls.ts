import { Poll } from '@/types/poll';

export const mockPolls: Poll[] = [
  {
    id: '1',
    title: 'What is your favorite programming language?',
    description: 'Vote for your preferred programming language',
    options: [
      { id: '1-1', text: 'JavaScript', votes: 150 },
      { id: '1-2', text: 'Python', votes: 120 },
      { id: '1-3', text: 'Java', votes: 80 },
      { id: '1-4', text: 'C#', votes: 70 },
      { id: '1-5', text: 'Go', votes: 50 },
    ],
    createdBy: 'user1',
    createdAt: '2023-09-15T10:00:00Z',
    expiresAt: '2023-12-31T23:59:59Z',
    isActive: true,
    totalVotes: 470,
  },
  {
    id: '2',
    title: 'Which frontend framework do you prefer?',
    description: 'Vote for your favorite frontend framework or library',
    options: [
      { id: '2-1', text: 'React', votes: 200 },
      { id: '2-2', text: 'Vue', votes: 150 },
      { id: '2-3', text: 'Angular', votes: 100 },
      { id: '2-4', text: 'Svelte', votes: 80 },
    ],
    createdBy: 'user2',
    createdAt: '2023-10-05T14:30:00Z',
    expiresAt: null,
    isActive: true,
    totalVotes: 530,
  },
  {
    id: '3',
    title: 'What is your preferred database?',
    description: 'Vote for the database you use most often',
    options: [
      { id: '3-1', text: 'PostgreSQL', votes: 120 },
      { id: '3-2', text: 'MongoDB', votes: 100 },
      { id: '3-3', text: 'MySQL', votes: 90 },
      { id: '3-4', text: 'SQLite', votes: 50 },
      { id: '3-5', text: 'Redis', votes: 40 },
    ],
    createdBy: 'user3',
    createdAt: '2023-11-10T09:15:00Z',
    expiresAt: '2024-02-28T23:59:59Z',
    isActive: true,
    totalVotes: 400,
  },
];