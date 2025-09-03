'use client';

import { useState } from 'react';
import { PollCard } from './poll-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Poll } from '@/types/poll';

interface PollsListProps {
  polls: Poll[];
  showSearch?: boolean;
}

export function PollsList({ polls, showSearch = true }: PollsListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPolls = polls.filter((poll) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      poll.title.toLowerCase().includes(searchLower) ||
      poll.description.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      {showSearch && (
        <div className="flex gap-2">
          <Input
            placeholder="Search polls..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
          {searchQuery && (
            <Button variant="ghost" onClick={() => setSearchQuery('')}>
              Clear
            </Button>
          )}
        </div>
      )}

      {filteredPolls.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-muted-foreground">
            {searchQuery
              ? 'No polls found matching your search.'
              : 'No polls available.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPolls.map((poll) => (
            <PollCard key={poll.id} poll={poll} preview={true} />
          ))}
        </div>
      )}
    </div>
  );
}