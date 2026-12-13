"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="grid min-h-[70svh] place-items-center py-8">
      <section className="glass-panel w-full max-w-xl p-7 text-center sm:p-12">
          
          <SearchX className="w-12 h-12 sm:w-16 sm:h-16 text-primary mb-4 sm:mb-6 mx-auto opacity-80" />
          
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter leading-tight text-foreground mb-3 sm:mb-4">
            404
          </h1>
          <h2 className="font-headline text-xl sm:text-2xl font-bold text-primary mb-3 sm:mb-4">
            Page not found
          </h2>
          
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed font-light mb-6 sm:mb-8">
            This page may have moved or the link may be incorrect.
          </p>
          
          <Button asChild className="min-h-11 rounded-full px-6">
            <Link href="/" className="flex items-center gap-2 justify-center">
              <ArrowLeft className="w-5 h-5" />
              Back to CivicLens
            </Link>
          </Button>
      </section>
    </div>
  );
}
