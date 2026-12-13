"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertOctagon, RefreshCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Optionally log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[70svh] place-items-center py-8">
      <section className="glass-panel w-full max-w-xl p-7 text-center sm:p-12">
          
          <AlertOctagon className="w-12 h-12 sm:w-16 sm:h-16 text-destructive mb-4 sm:mb-6 mx-auto" />
          
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tighter leading-tight text-foreground mb-3 sm:mb-4">
            Something went wrong
          </h1>
          
          <p className="my-6 text-muted-foreground">We couldn&rsquo;t load this page. Please try again.</p>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Button 
              onClick={() => reset()}
              className="min-h-11 rounded-full px-6"
            >
              <RefreshCcw className="w-5 h-5 mr-2" />
              Try again
            </Button>
            <Button 
              onClick={() => window.location.href = '/'}
              variant="outline" 
              className="min-h-11 rounded-full px-6"
            >
              Return Home
            </Button>
          </div>
      </section>
    </div>
  );
}
