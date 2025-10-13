import { SendForm } from './send-form';

export default function SendPage() {
  return (
    <div className="container py-8 md:py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-center font-headline text-3xl font-bold md:text-4xl">
          Send a Parcel
        </h1>
        <p className="mt-2 text-center text-muted-foreground">
          Follow the steps below to get your parcel on its way.
        </p>
        <SendForm />
      </div>
    </div>
  );
}
