"use client";

import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { BellRing, MapPin, Navigation, ShieldAlert, Siren } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SOSAlert } from "@/lib/types";
import { SOSAcceptButton } from "@/components/profile/SOSAcceptButton";
import { buildGoogleMapsUrl } from "@/lib/utils";

type SOSDashboardProps = {
    helperAlerts: SOSAlert[];
    sentAlerts: SOSAlert[];
    currentUserId: string;
    defaultTab?: string;
};

// Emergency Tone overrides for Digital Curator design system
function statusTone(status: SOSAlert["status"]) {
    if (status === "Accepted") {
        return "border-emerald-500/40 bg-emerald-500/10 text-emerald-400";
    }
    if (status === "Resolved") {
        return "border-outline-variant/30 bg-background text-on-surface-variant";
    }
    // High Alert Danger (Sunset Crimson / Pink 500)
    return "border-pink-500/40 bg-muted text-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.3)]";
}

export function SOSDashboard({ helperAlerts, sentAlerts, currentUserId, defaultTab }: SOSDashboardProps) {
    return (
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[32px] border border-pink-500/20 glass-panel p-1 shadow-[0_15px_50px_rgba(219,39,119,0.08)] group">
            {/* Background glowing gradients */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-pink-600/10 rounded-full blur-[100px] opacity-60 pointer-events-none -translate-y-1/2 translate-x-1/2 group-hover:bg-pink-500/20 transition-colors duration-1000"></div>

            <div className="rounded-[20px] sm:rounded-[28px] border border-outline-variant/10 bg-card/60 backdrop-blur-2xl p-3.5 sm:p-6 relative z-10 h-full">
                <div className="flex items-center gap-3 mb-5 sm:mb-8 pb-3 sm:pb-4 border-b border-pink-500/20">
                    <div className="relative flex items-center justify-center p-2.5 sm:p-3 rounded-2xl bg-pink-500/10 border border-pink-500/30 shrink-0">
                        <Siren className="h-5 w-5 sm:h-6 sm:w-6 text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)] animate-pulse" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-xl sm:text-2xl font-bold text-foreground font-headline tracking-tighter drop-shadow-sm">Emergency Center</h2>
                        <p className="text-[11px] font-bold text-pink-400 uppercase tracking-widest font-headline opacity-80 mt-1">Real-time SOS Intel</p>
                    </div>
                </div>

                <Tabs defaultValue={defaultTab === "mine" ? "mine" : "helpers"} className="space-y-5 sm:space-y-6">
                    <TabsList className="grid w-full grid-cols-2 p-1 sm:p-1.5 h-auto bg-background/80 border border-outline-variant/20 rounded-full">
                        <TabsTrigger 
                            value="helpers" 
                            className="gap-1.5 sm:gap-2 min-h-[40px] sm:h-11 px-2 rounded-full font-headline font-bold uppercase tracking-wider text-[11px] sm:text-xs text-on-surface-variant data-[state=active]:bg-pink-600 data-[state=active]:text-white data-[state=active]:shadow-[0_0_20px_rgba(219,39,119,0.5)] transition-all"
                        >
                            <BellRing className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                            <span className="truncate">Help Nearby</span>
                        </TabsTrigger>
                        <TabsTrigger 
                            value="mine" 
                            className="gap-1.5 sm:gap-2 min-h-[40px] sm:h-11 px-2 rounded-full font-headline font-bold uppercase tracking-wider text-[11px] sm:text-xs text-on-surface-variant data-[state=active]:bg-pink-600 data-[state=active]:text-white data-[state=active]:shadow-[0_0_20px_rgba(219,39,119,0.5)] transition-all"
                        >
                            <ShieldAlert className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                            <span className="truncate">My SOS</span>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="helpers" className="space-y-4">
                        {helperAlerts.length === 0 ? (
                            <div className="rounded-[24px] border border-dashed border-outline-variant/30 bg-background/50 p-6 sm:p-10 text-center flex flex-col items-center justify-center">
                                <ShieldAlert className="h-10 w-10 text-on-surface-variant/30 mb-4" />
                                <p className="text-sm text-on-surface-variant font-headline font-semibold">No active SOS alerts assigned to your area right now.</p>
                                <p className="text-xs text-on-surface-variant/50 font-body mt-2">Stand by for incoming emergencies.</p>
                            </div>
                        ) : (
                            helperAlerts.map((alert) => {
                                const mapsUrl = buildGoogleMapsUrl({
                                    lat: alert.locationLat,
                                    lng: alert.locationLng,
                                    label: alert.locationAddress,
                                });

                                return (
                                <div key={alert.id} className="rounded-2xl sm:rounded-[24px] border border-outline-variant/15 glass-panel backdrop-blur-xl p-3.5 sm:p-5 shadow-sm hover:border-pink-500/40 hover:bg-muted hover:shadow-[0_10px_30px_rgba(219,39,119,0.1)] transition-all group">
                                    <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
                                        <div className="space-y-2 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                                <p className="font-black font-headline text-base sm:text-lg tracking-tight text-foreground">{alert.emergencyType}</p>
                                                <Badge variant="outline" className={`font-headline uppercase tracking-widest text-[10px] font-bold px-3 py-1 ${statusTone(alert.status)}`}>
                                                    {alert.status}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-on-surface-variant/60 font-body flex items-center gap-1.5 opacity-80">
                                                <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse"></span>
                                                Broadcast {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                                            </p>
                                        </div>
                                        {alert.status === "Active" ? (
                                            <SOSAcceptButton alertId={alert.id} />
                                        ) : alert.acceptedById === currentUserId ? (
                                            <div className="flex flex-wrap items-center gap-3">
                                                <Badge variant="outline" className="border-emerald-500/40 bg-background text-emerald-400 font-headline uppercase font-bold text-[10px] tracking-widest px-3 py-1.5">
                                                    You Intervened
                                                </Badge>
                                                {alert.status !== 'Resolved' ? (
                                                    <Button asChild size="sm" className="h-9 gap-2 rounded-full border border-primary/30 bg-primary/10 hover:bg-primary/20 hover:text-primary transition-all font-headline font-bold text-xs uppercase tracking-wider text-primary">
                                                        <Link href={`/sos/${alert.id}`}>
                                                            <Navigation className="h-3 w-3" />
                                                            Live Tracking
                                                        </Link>
                                                    </Button>
                                                ) : mapsUrl ? (
                                                    <Button asChild size="sm" className="h-9 gap-2 rounded-full border border-primary/30 bg-primary/10 hover:bg-primary/20 hover:text-primary transition-all font-headline font-bold text-xs uppercase tracking-wider text-primary">
                                                        <Link href={mapsUrl} target="_blank" rel="noreferrer">
                                                            <Navigation className="h-3 w-3" />
                                                            View on Map
                                                        </Link>
                                                    </Button>
                                                ) : null}
                                            </div>
                                        ) : (
                                            <Badge variant="outline" className="border-outline-variant/30 bg-background text-on-surface-variant font-headline uppercase font-bold text-[10px] tracking-widest px-3 py-1.5">
                                                Accepted by {alert.acceptedByName || "another hero"}
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="mt-4 sm:mt-5 rounded-[16px] border border-outline-variant/10 bg-background/50 p-3.5 sm:p-4 text-sm font-body">
                                        <div className="flex items-start gap-2 font-bold text-on-surface min-w-0">
                                            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-pink-500" />
                                            <span className="break-words min-w-0">{alert.locationAddress}</span>
                                        </div>
                                        <div className="pl-6 space-y-1">
                                            <p className="text-xs text-on-surface-variant/70 mt-1">Pincode: {alert.pincode}</p>
                                            {typeof alert.distanceKm === "number" && (
                                                <p className="text-xs text-pink-400/80 font-bold uppercase tracking-widest mt-1">~{alert.distanceKm.toFixed(1)} km away</p>
                                            )}
                                        </div>
                                        {alert.details && (
                                            <p className="mt-3 text-sm text-on-surface-variant bg-surface-container-low/30 p-3 flex border-l-2 border-pink-500/50 rounded-r-lg">{alert.details}</p>
                                        )}
                                        {alert.status !== 'Resolved' ? (
                                            <div className="mt-4 border-t border-outline-variant/10 pt-3">
                                                <Button asChild variant="outline" size="sm" className="h-8 gap-2 rounded-full border border-outline-variant/30 bg-transparent hover:bg-pink-500/10 hover:border-pink-500/50 hover:text-pink-400 transition-all font-headline tracking-widest uppercase text-[10px] font-bold">
                                                    <Link href={`/sos/${alert.id}`}>
                                                        <Navigation className="h-3 w-3" />
                                                        Live Tracking
                                                    </Link>
                                                </Button>
                                            </div>
                                        ) : mapsUrl ? (
                                            <div className="mt-4 border-t border-outline-variant/10 pt-3">
                                                <Button asChild variant="outline" size="sm" className="h-8 gap-2 rounded-full border border-outline-variant/30 bg-transparent hover:bg-pink-500/10 hover:border-pink-500/50 hover:text-pink-400 transition-all font-headline tracking-widest uppercase text-[10px] font-bold">
                                                    <Link href={mapsUrl} target="_blank" rel="noreferrer">
                                                        <Navigation className="h-3 w-3" />
                                                        View on Map
                                                    </Link>
                                                </Button>
                                            </div>
                                        ) : null}
                                    </div>
                                </div>
                                );
                            })
                        )}
                    </TabsContent>

                    <TabsContent value="mine" className="space-y-4">
                        {sentAlerts.length === 0 ? (
                            <div className="rounded-[24px] border border-dashed border-outline-variant/30 bg-background/50 p-6 sm:p-10 text-center flex flex-col items-center justify-center">
                                <ShieldAlert className="h-10 w-10 text-on-surface-variant/30 mb-4" />
                                <p className="text-sm text-on-surface-variant font-headline font-semibold">You have not transmitted any SOS alerts yet.</p>
                            </div>
                        ) : (
                            sentAlerts.map((alert) => {
                                const mapsUrl = buildGoogleMapsUrl({
                                    lat: alert.locationLat,
                                    lng: alert.locationLng,
                                    label: alert.locationAddress,
                                });

                                return (
                                <div key={alert.id} className="rounded-2xl sm:rounded-[24px] border border-outline-variant/15 glass-panel backdrop-blur-xl p-3.5 sm:p-5 shadow-sm hover:border-pink-500/40 hover:bg-muted transition-all">
                                    <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                                        <div className="space-y-2 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                                <p className="font-black font-headline text-base sm:text-lg tracking-tight text-foreground">{alert.emergencyType}</p>
                                                <Badge variant="outline" className={`font-headline uppercase tracking-widest text-[10px] font-bold px-3 py-1 ${statusTone(alert.status)}`}>
                                                    {alert.status}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-on-surface-variant/60 font-body flex items-center gap-1.5 opacity-80">
                                                <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse"></span>
                                                Transmitted {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                                            </p>
                                        </div>
                                        <Badge variant="outline" className="border-pink-500/30 bg-pink-500/10 text-pink-400 font-headline uppercase font-bold text-[10px] tracking-widest px-3 py-1.5 shadow-[0_0_10px_rgba(236,72,153,0.2)_inset]">
                                            {alert.notifiedHeroIds.length} rescuer{alert.notifiedHeroIds.length === 1 ? "" : "s"} pinged
                                        </Badge>
                                    </div>

                                    <div className="mt-4 sm:mt-5 rounded-[16px] border border-outline-variant/10 bg-background/50 p-3.5 sm:p-4 text-sm font-body">
                                        <div className="flex items-start gap-2 font-bold text-on-surface min-w-0">
                                            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-pink-500" />
                                            <span className="break-words min-w-0">{alert.locationAddress}</span>
                                        </div>
                                        <div className="pl-6 space-y-1">
                                            <p className="text-xs text-on-surface-variant/70 mt-1">Pincode: {alert.pincode}</p>
                                        </div>

                                        <div className="mt-4 p-3 bg-surface-container-low/40 rounded-xl border-l-2 border-outline-variant/30 flex items-start flex-col gap-2">
                                            {alert.status === "Resolved" ? (
                                                <p className="text-xs text-emerald-400 font-headline uppercase tracking-widest font-bold flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)]"></span>
                                                    Incident secured and resolved.
                                                </p>
                                            ) : alert.acceptedByName ? (
                                                <p className="text-xs text-emerald-400 font-headline uppercase tracking-widest font-bold flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,1)]"></span>
                                                    {alert.acceptedByName} is responding.
                                                </p>
                                            ) : (
                                                <p className="text-xs text-pink-400 font-headline uppercase tracking-widest font-bold flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse shadow-[0_0_8px_rgba(236,72,153,1)]"></span>
                                                    Broadcasting to local heroes...
                                                </p>
                                            )}
                                            {alert.details && (
                                                <p className="mt-1 text-sm text-on-surface-variant/90 border-t border-outline-variant/10 pt-2 w-full">{alert.details}</p>
                                            )}
                                        </div>

                                        {alert.status !== 'Resolved' ? (
                                            <div className="mt-4 border-t border-outline-variant/10 pt-3">
                                                <Button asChild variant="outline" size="sm" className="h-8 gap-2 rounded-full border border-outline-variant/30 bg-transparent hover:bg-pink-500/10 hover:border-pink-500/50 hover:text-pink-400 transition-all font-headline tracking-widest uppercase text-[10px] font-bold">
                                                    <Link href={`/sos/${alert.id}`}>
                                                        <Navigation className="h-3 w-3" />
                                                        Live Tracking
                                                    </Link>
                                                </Button>
                                            </div>
                                        ) : mapsUrl ? (
                                            <div className="mt-4 border-t border-outline-variant/10 pt-3">
                                                <Button asChild variant="outline" size="sm" className="h-8 gap-2 rounded-full border border-outline-variant/30 bg-transparent hover:bg-pink-500/10 hover:border-pink-500/50 hover:text-pink-400 transition-all font-headline tracking-widest uppercase text-[10px] font-bold">
                                                    <Link href={mapsUrl} target="_blank" rel="noreferrer">
                                                        <Navigation className="h-3 w-3" />
                                                        View on Map
                                                    </Link>
                                                </Button>
                                            </div>
                                        ) : null}
                                    </div>
                                </div>
                                );
                            })
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
