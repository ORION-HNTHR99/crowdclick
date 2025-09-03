'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PollCard } from '@/components/polls/poll-card';
import { Button } from '@/components/ui/button';
import { mockPolls } from '@/data/mock-polls';
import { Poll } from '@/types/poll';

export default function PollDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call to fetch poll by ID
    setIsLoading(true);
    setTimeout(() => {
      const foundPoll = mockPolls.find(p => p.id === params.id);
      setPoll(foundPoll || null);
      setIsLoading(false);
    }, 500);
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="container py-8 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="container py-8 space-y-6">
        <div className="text-center py-10">
          <h2 className="text-2xl font-bold">Poll Not Found</h2>
          <p className="text-muted-foreground mt-2">The poll you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.push('/polls')} className="mt-4">
            Back to Polls
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="outline" onClick={() => router.back()}>
          Back
        </Button>
        <h1 className="text-2xl font-bold">Poll Details</h1>
      </div>
      
      <div className="max-w-2xl mx-auto">
        <PollCard poll={poll} />
      </div>
    </div>
  );
}