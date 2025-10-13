import Link from 'next/link';
import { Logo } from '@/components/icons/logo';
import { cn } from '@/lib/utils';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="flex items-center space-x-2">
          <Logo className="h-6 w-6" />
          <span className="inline-block font-bold font-headline text-lg">
            SwiftRoute
          </span>
        </Link>
      </div>
    </header>
  );
}
