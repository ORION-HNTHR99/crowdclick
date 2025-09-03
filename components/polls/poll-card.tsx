'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Poll, PollOption } from '@/types/poll';

interface PollCardProps {
  poll: Poll;
  preview?: boolean;
}

export function PollCard({ poll, preview = false }: PollCardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const handleVote = () => {
    if (!selectedOption) return;
    
    setIsVoting(true);
    
    // Simulate API call to submit vote
    setTimeout(() => {
      setIsVoting(false);
      setHasVoted(true);
      console.log(`Voted for option ${selectedOption} in poll ${poll.id}`);
    }, 500);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculatePercentage = (votes: number) => {
    return poll.totalVotes > 0 ? Math.round((votes / poll.totalVotes) * 100) : 0;
  };

  return (
    <Card className="w-full hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle className="text-xl">{poll.title}</CardTitle>
        <CardDescription>{poll.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {hasVoted ? (
          <div className="space-y-3">
            {poll.options.map((option) => (
              <div key={option.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{option.text}</span>
                  <span>{calculatePercentage(option.votes)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-primary h-2.5 rounded-full"
                    style={{ width: `${calculatePercentage(option.votes)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-muted-foreground">{option.votes} votes</p>
              </div>
            ))}
            <p className="text-sm text-muted-foreground pt-2">
              Total votes: {poll.totalVotes}
            </p>
          </div>
        ) : (
          <RadioGroup
            value={selectedOption || ''}
            onValueChange={setSelectedOption}
            className="space-y-2"
          >
            {poll.options.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <RadioGroupItem value={option.id} id={option.id} />
                <Label htmlFor={option.id} className="cursor-pointer">
                  {option.text}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}
      </CardContent>
      <CardFooter className="flex flex-col space-y-3">
        <div className="flex justify-between w-full text-sm text-muted-foreground">
          <span>Created: {formatDate(poll.createdAt)}</span>
          {poll.expiresAt && (
            <span>Expires: {formatDate(poll.expiresAt)}</span>
          )}
        </div>
        <div className="flex justify-between w-full">
          {!preview && !hasVoted && (
            <Button 
              onClick={handleVote} 
              disabled={!selectedOption || isVoting}
              className="w-full"
            >
              {isVoting ? 'Submitting...' : 'Vote'}
            </Button>
          )}
          {!preview && hasVoted && (
            <Button variant="outline" className="w-full" disabled>
              Voted
            </Button>
          )}
          {preview && (
            <Link href={`/polls/${poll.id}`} className="w-full">
              <Button variant="outline" className="w-full">
                View Details
              </Button>
            </Link>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}