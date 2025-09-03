import { PollsList } from '@/components/polls/polls-list';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { mockPolls } from '@/data/mock-polls';

export default function PollsPage() {
  return (
    <div className="container py-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Polls</h1>
        <Link href="/polls/create">
          <Button>Create New Poll</Button>
        </Link>
      </div>
      <PollsList polls={mockPolls} />
    </div>
  );
}