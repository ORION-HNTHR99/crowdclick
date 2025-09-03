'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth/auth-provider';

export function MainNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isActive = (path: string) => {
    return pathname === path || pathname?.startsWith(`${path}/`);
  };

  return (
    <nav className="flex items-center space-x-4 lg:space-x-6">
      <Link
        href="/"
        className={`text-sm font-medium transition-colors hover:text-primary ${
          isActive('/') ? 'text-primary' : 'text-muted-foreground'
        }`}
      >
        Home
      </Link>
      <Link
        href="/polls"
        className={`text-sm font-medium transition-colors hover:text-primary ${
          isActive('/polls') ? 'text-primary' : 'text-muted-foreground'
        }`}
      >
        Polls
      </Link>
      {user ? (
        <>
          <Link
            href="/dashboard"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              isActive('/dashboard') ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            Dashboard
          </Link>
          <Button variant="ghost" onClick={logout} className="text-sm font-medium">
            Logout
          </Button>
        </>
      ) : (
        <>
          <Link
            href="/auth/login"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              isActive('/auth/login') ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            Login
          </Link>
          <Link
            href="/auth/register"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              isActive('/auth/register') ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            Register
          </Link>
        </>
      )}
    </nav>
  );
}