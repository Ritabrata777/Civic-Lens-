"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, MapPinned, Search, ShieldCheck } from 'lucide-react';
import { LocalityScoreResult } from '@/lib/types';

export function CivicScoreLookup({ initialPin }: { initialPin?: string }) {
    const [pincode, setPincode] = useState(initialPin ?? '713103');
    const initialized = useRef(false);
    const [result, setResult] = useState<LocalityScoreResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const scoreTone = !result
        ? 'from-slate-500 to-slate-700'
        : !result.hasReports
            ? 'from-slate-500 to-slate-700'
            : result.score < 40
            ? 'from-rose-500 to-red-700'
            : result.score < 70
                ? 'from-amber-400 to-orange-600'
                : 'from-emerald-400 to-teal-700';

    const handleSearch = useCallback(() => {
        startTransition(async () => {
            setError(null);

            try {
                const response = await fetch(`/api/locality-score/${pincode.trim()}?t=${Date.now()}`, {
                    cache: 'no-store',
                });
                const payload = await response.json();

                if (!response.ok) {
                    throw new Error(payload.message || 'Unable to load locality score.');
                }

                setResult(payload);
            } catch (searchError) {
                setResult(null);
                setError(searchError instanceof Error ? searchError.message : 'Unable to load locality score.');
            }
        });
    }, [pincode]);

    useEffect(() => {
        if (!initialPin || initialized.current) return;
        initialized.current = true;
        handleSearch();
    }, [initialPin, handleSearch]);

    return (
    <Card className="border-border/60 shadow-lg">
        <CardHeader className="space-y-4 p-4 sm:p-6">
            <div className="flex items-center gap-2">
                <MapPinned className="h-5 w-5 shrink-0 text-primary" />
                <CardTitle className="text-lg sm:text-xl">Check your locality</CardTitle>
            </div>
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={event => {
                        event.preventDefault();
                        if (!isPending && pincode.length === 6) handleSearch();
                    }}>
                <Input
                    value={pincode}
                    onChange={(event) => setPincode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    aria-label="Six-digit pincode" inputMode="numeric" autoComplete="postal-code"
                        placeholder="Enter a six-digit PIN code"
                    className="h-11"
                />
                <Button type="submit" disabled={isPending || pincode.length !== 6} className="h-11 gap-2">
                    <Search className="h-4 w-4" />
                    {isPending ? 'Checking...' : 'Check Score'}
                </Button>
            </form>
        </CardHeader>
        <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
            {!result && !error ? (
                <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 p-4 sm:p-6 text-sm text-muted-foreground">
                    Enter a PIN code like <span className="font-semibold text-foreground">713103</span> to see the civic health score. If nobody has reported any issues there yet, we will show that the score is only an estimate.
                </div>
            ) : null}

            {error ? (
                <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                </div>
            ) : null}

            {result ? (
                <div className="space-y-4">
                    <div className={`rounded-2xl sm:rounded-3xl bg-gradient-to-br ${scoreTone} p-4 sm:p-6 text-white shadow-xl`}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm uppercase tracking-[0.2em] sm:tracking-[0.24em] text-white/70">Locality Score</p>
                                <h3 className={`mt-2 font-bold ${result.hasReports ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'}`}>
                                    {result.hasReports ? `${result.score}/100` : 'No issue data yet'}
                                </h3>
                                {!result.hasReports ? (
                                    <p className="mt-2 text-sm text-white/80">Possible baseline: {result.score}/100</p>
                                ) : null}
                                <p className="mt-2 text-sm text-white/80 break-words">{result.localityName}</p>
                            </div>
                            <div className="rounded-full bg-white/15 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold">
                                {result.grade}
                            </div>
                        </div>
                        <p className="mt-4 max-w-xl text-sm text-white/85">{result.summary}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                        <div className="rounded-2xl border bg-background p-3.5 sm:p-4">
                            <p className="text-[11px] sm:text-xs uppercase tracking-wide text-muted-foreground">Total Issues</p>
                            <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-semibold">{result.totalIssues}</p>
                        </div>
                        <div className="rounded-2xl border bg-background p-3.5 sm:p-4">
                            <p className="text-[11px] sm:text-xs uppercase tracking-wide text-muted-foreground">Open Issues</p>
                            <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-semibold">{result.openIssues}</p>
                        </div>
                        <div className="rounded-2xl border bg-background p-3.5 sm:p-4">
                            <p className="text-[11px] sm:text-xs uppercase tracking-wide text-muted-foreground">Resolved</p>
                            <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-semibold">{result.resolvedIssues}</p>
                        </div>
                        <div className="rounded-2xl border bg-background p-3.5 sm:p-4">
                            <p className="text-[11px] sm:text-xs uppercase tracking-wide text-muted-foreground">Urgent Flags</p>
                            <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-semibold">{result.urgentIssues}</p>
                        </div>
                    </div>

                    <div className="rounded-2xl border bg-muted/20 p-4">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <ShieldCheck className="h-4 w-4 text-primary" />
                            Score model
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {result.hasReports
                                ? 'Base score is 100. Each reported issue reduces 10 points. Resolved issues add a small recovery boost, while urgent complaints increase the penalty.'
                                : 'Nobody has uploaded an issue for this pincode yet. Because the model starts from 100 and subtracts from actual reports, this is only a possible baseline, not proof that the area is perfect.'}
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-background">
                        <div className="border-b px-4 py-3">
                            <p className="font-semibold">Problems in this pincode</p>
                        </div>
                        <div className="space-y-3 p-4">
                            {result.issueCounts.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No one has uploaded any issues for this pincode yet.</p>
                            ) : (
                                result.issueCounts.map((issue) => (
                                    <div key={issue.category} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/30 px-3.5 py-2.5 sm:px-4 sm:py-3">
                                        <p className="text-sm font-medium">{issue.category}</p>
                                        <p className="text-sm text-muted-foreground shrink-0">{issue.count} reported</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            ) : null}
        </CardContent>
    </Card>
    );
}
