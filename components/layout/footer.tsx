import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container flex flex-col items-center justify-between gap-4 py-6 md:h-16 md:flex-row md:py-0">
        <div className="text-center text-sm text-muted-foreground md:text-left">
          &copy; {new Date().getFullYear()} CrowdClick. All rights reserved.
        </div>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <Link href="/polls" className="hover:underline">
            Polls
          </Link>
          <Link href="/auth/login" className="hover:underline">
            Login
          </Link>
          <Link href="/auth/register" className="hover:underline">
            Register
          </Link>
        </div>
      </div>
    </footer>
  );
}