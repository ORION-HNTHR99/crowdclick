import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PollsList } from '@/components/polls/polls-list';
import { mockPolls } from '@/data/mock-polls';

export default function Home() {
  // Get the most recent 3 polls for the homepage
  const recentPolls = mockPolls.slice(0, 3);

  return (
    <div className="flex flex-col gap-12 py-8">
      {/* Hero Section */}
      <section className="container px-4 md:px-6 flex flex-col items-center text-center space-y-4 py-12">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tighter">
          Create and Vote on Polls with CrowdClick
        </h1>
        <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed max-w-[700px]">
          The easiest way to create polls, gather opinions, and make decisions together.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Link href="/polls">
            <Button size="lg">Browse Polls</Button>
          </Link>
          <Link href="/polls/create">
            <Button size="lg" variant="outline">Create a Poll</Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container px-4 md:px-6 py-12 bg-muted/50">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tighter">Why Choose CrowdClick?</h2>
          <p className="text-muted-foreground md:text-lg mt-2">Simple, fast, and powerful polling platform</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="p-4 bg-primary/10 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
            </div>
            <h3 className="text-xl font-bold">Easy to Use</h3>
            <p className="text-muted-foreground">Create polls in seconds with our intuitive interface</p>
          </div>
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="p-4 bg-primary/10 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                <path d="M3 3v18h18"/>
                <path d="m19 9-5 5-4-4-3 3"/>
              </svg>
            </div>
            <h3 className="text-xl font-bold">Real-time Results</h3>
            <p className="text-muted-foreground">Watch votes come in and see results update instantly</p>
          </div>
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="p-4 bg-primary/10 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                <path d="M12 8v4l3 3"/>
              </svg>
            </div>
            <h3 className="text-xl font-bold">Timed Polls</h3>
            <p className="text-muted-foreground">Set expiration dates for your polls to create urgency</p>
          </div>
        </div>
      </section>

      {/* Recent Polls Section */}
      <section className="container px-4 md:px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold tracking-tighter">Recent Polls</h2>
          <Link href="/polls">
            <Button variant="ghost">View All</Button>
          </Link>
        </div>
        <PollsList polls={recentPolls} showSearch={false} />
      </section>
    </div>
  );
}
