import { Button } from '@/components/ui/button';
import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="container relative flex h-[calc(100vh-4rem)] flex-col items-center justify-center gap-8 text-center">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#C8E6C9_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#385139_1px,transparent_1px)]"></div>
      
      <div className="max-w-2xl">
        <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
          SwiftRoute
        </h1>
        <p className="mt-6 text-lg leading-8 text-foreground/80">
          Deliver Smart, Travel Green.
        </p>
        <p className="mt-2 text-base text-foreground/60">
          Leveraging public transport for affordable, eco-friendly, and quick logistics.
        </p>
      </div>

      <div className="flex gap-4">
        <Button asChild size="lg" className="font-bold">
          <Link href="/send">
            Send a Parcel
            <ArrowRight />
          </Link>
        </Button>
        <Button asChild size="lg" variant="secondary" className="font-bold">
          <Link href="/track">
            Track a Parcel
            <Search />
          </Link>
        </Button>
      </div>
    </div>
  );
}
