
import { redirect } from "next/navigation";
import { getSOSAlertByIdAction } from "@/server/actions";
import { LiveSOSTracker } from "@/components/profile/LiveSOSTracker";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

import { getAuthUserId } from "@/lib/auth-server";

export default async function SOSTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const userId = await getAuthUserId();

  if (!userId) {
    redirect("/");
  }

  const { id } = await params;
  const res = await getSOSAlertByIdAction(id);

  if (!res.success || !res.alert) {
    return (
      <div className="min-h-[65dvh] alert-sheet glass-panel flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-bold text-foreground font-headline">Alert Not Found</h1>
          <p className="text-on-surface-variant/70 font-body">{res.message || "We couldn't find this SOS alert or you don't have permission to view it."}</p>
          <Button asChild variant="outline" className="mt-4 border-pink-500/30 text-pink-500 hover:bg-pink-500/10">
            <Link href="/profile">Back to Profile</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80dvh] rounded-2xl alert-sheet glass-panel flex flex-col overflow-hidden">
      <header className="px-3 sm:px-6 py-3 sm:py-4 border-b border-outline-variant/10 bg-card/60 backdrop-blur-xl flex items-center gap-3 sm:gap-4">
        <Button asChild variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-full text-on-surface-variant hover:text-foreground hover:bg-muted">
          <Link href="/profile" aria-label="Back to Profile">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="min-w-0">
           <h1 className="text-lg sm:text-xl font-bold text-foreground font-headline tracking-tight truncate">SOS tracking</h1>
           <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest opacity-80">Live Emergency Tracking</p>
        </div>
      </header>
      
      <main className="flex-1 p-3 sm:p-6 max-w-7xl mx-auto w-full flex flex-col min-w-0">
         <LiveSOSTracker initialAlert={res.alert} currentUserId={userId} />
      </main>
    </div>
  );
}
