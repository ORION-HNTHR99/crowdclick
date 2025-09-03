'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PollsList } from '@/components/polls/polls-list';
import { mockPolls } from '@/data/mock-polls';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('my-polls');

  // Filter polls created by the current user
  const userPolls = mockPolls.filter(poll => poll.createdBy === user?.email);
  
  // Filter polls the user has voted on (simulated data)
  const votedPolls = mockPolls.filter((_, index) => index % 3 === 0); // Just for demo purposes

  if (!user) {
    // If not logged in, redirect to login page
    router.push('/auth/login');
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <p>Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {user.name || user.email}!</p>
        </div>
        <div className="flex gap-4">
          <Link href="/polls/create">
            <Button>Create New Poll</Button>
          </Link>
          <Button variant="outline" onClick={logout}>Logout</Button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Polls</CardTitle>
            <CardDescription>Polls you've created</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{userPolls.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Votes Cast</CardTitle>
            <CardDescription>Your participation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{votedPolls.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Active Polls</CardTitle>
            <CardDescription>Currently running</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {userPolls.filter(poll => poll.isActive).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="my-polls" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="my-polls">My Polls</TabsTrigger>
          <TabsTrigger value="voted-polls">Polls I've Voted On</TabsTrigger>
        </TabsList>
        <TabsContent value="my-polls">
          {userPolls.length > 0 ? (
            <PollsList polls={userPolls} />
          ) : (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium mb-2">You haven't created any polls yet</h3>
              <p className="text-muted-foreground mb-6">Create your first poll to start gathering opinions</p>
              <Link href="/polls/create">
                <Button>Create Your First Poll</Button>
              </Link>
            </div>
          )}
        </TabsContent>
        <TabsContent value="voted-polls">
          {votedPolls.length > 0 ? (
            <PollsList polls={votedPolls} />
          ) : (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium mb-2">You haven't voted on any polls yet</h3>
              <p className="text-muted-foreground mb-6">Browse polls and cast your vote</p>
              <Link href="/polls">
                <Button>Browse Polls</Button>
              </Link>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}