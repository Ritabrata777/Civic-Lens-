"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Map, { Marker, NavigationControl, Source, Layer } from "react-map-gl/maplibre";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { SOSAlert } from "@/lib/types";
import { getSOSAlertByIdAction, updateSOSHelperLocationAction, resolveSOSAlertAction } from "@/server/actions";
import { ShieldAlert, User, Navigation, Clock, MapPin, Radio, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Inline raster tile style — no API key, no external JSON fetch
const MAP_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    "carto-dark": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
    },
  },
  layers: [
    {
      id: "carto-dark-layer",
      type: "raster",
      source: "carto-dark",
      minzoom: 0,
      maxzoom: 20,
    },
  ],
};

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatETA(distKm: number): string {
  // Walking speed ~5 km/h, driving ~30 km/h — pick based on distance
  const speed = distKm > 2 ? 30 : 5;
  const minutes = Math.round((distKm / speed) * 60);
  if (minutes < 1) return "Arriving now";
  if (minutes < 60) return `~${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remMin = minutes % 60;
  return `~${hours}h ${remMin}m`;
}

export function LiveSOSTracker({ initialAlert, currentUserId }: { initialAlert: SOSAlert; currentUserId: string }) {
  const [alert, setAlert] = useState<SOSAlert>(initialAlert);
  const [error, setError] = useState<string | null>(null);
  const [myLocation, setMyLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [resolving, setResolving] = useState(false);
  const mapRef = useRef<any>(null);

  const isHelper = currentUserId === alert.acceptedById;
  const isRequester = currentUserId === alert.senderId;

  // Get browser location on mount (for both parties as fallback)
  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {}, // Silently fail
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  // Poll for updates every 3 seconds (faster than before)
  useEffect(() => {
    if (alert.status === "Resolved") return;

    const interval = setInterval(async () => {
      const res = await getSOSAlertByIdAction(alert.id);
      if (res.success && res.alert) {
        setAlert((prev) => {
          if (
            prev.status !== res.alert.status ||
            prev.acceptedHelperLocationLat !== res.alert.acceptedHelperLocationLat ||
            prev.acceptedHelperLocationLng !== res.alert.acceptedHelperLocationLng
          ) {
            return res.alert as SOSAlert;
          }
          return prev;
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [alert.id, alert.status]);

  // If Helper: Watch live position and push to server
  useEffect(() => {
    if (!isHelper) return;
    if (alert.status === "Resolved") return;

    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setMyLocation({ lat: latitude, lng: longitude });
        setAlert((prev) => ({
          ...prev,
          acceptedHelperLocationLat: latitude,
          acceptedHelperLocationLng: longitude,
        }));
        await updateSOSHelperLocationAction(alert.id, latitude, longitude);
      },
      (err) => {
        console.error("Geolocation error:", err);
        setError("Please allow location access to share your live location.");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [isHelper, alert.id, alert.status]);

  // Fit map bounds when both markers are visible
  const fitBounds = useCallback(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const points: [number, number][] = [];

    const sosLat = alert.locationLat ?? myLocation?.lat;
    const sosLng = alert.locationLng ?? myLocation?.lng;
    if (sosLat != null && sosLng != null) points.push([sosLng, sosLat]);

    const helperLat = alert.acceptedHelperLocationLat;
    const helperLng = alert.acceptedHelperLocationLng;
    if (helperLat != null && helperLng != null) points.push([helperLng, helperLat]);

    if (points.length >= 2) {
      const bounds = new maplibregl.LngLatBounds(points[0], points[0]);
      points.forEach((p) => bounds.extend(p));
      map.fitBounds(bounds, { padding: 80, maxZoom: 16, duration: 1000 });
    }
  }, [alert, myLocation, mapReady]);

  useEffect(() => {
    fitBounds();
  }, [fitBounds]);



  // Use stored SOS location, or fall back to browser location
  const sosLat = alert.locationLat ?? myLocation?.lat;
  const sosLng = alert.locationLng ?? myLocation?.lng;

  const helperLat = alert.acceptedHelperLocationLat;
  const helperLng = alert.acceptedHelperLocationLng;

  // Compute distance and ETA
  let distanceKm: number | null = null;
  let eta: string | null = null;
  if (sosLat != null && sosLng != null && helperLat != null && helperLng != null) {
    distanceKm = haversineDistance(sosLat, sosLng, helperLat, helperLng);
    eta = formatETA(distanceKm);
  }

  // Route line GeoJSON
  const routeGeoJSON: GeoJSON.FeatureCollection | null =
    sosLat != null && sosLng != null && helperLat != null && helperLng != null
      ? {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: [
                  [helperLng, helperLat],
                  [sosLng, sosLat],
                ],
              },
            },
          ],
        }
      : null;

  // Determine initial center
  const centerLat = sosLat ?? helperLat ?? 20.5937;
  const centerLng = sosLng ?? helperLng ?? 78.9629;

  // Waiting for location?
  const waitingForLocation = centerLat === 20.5937 && sosLat == null && helperLat == null;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Status Bar */}
      <div className="bg-card/60 backdrop-blur-xl border border-pink-500/20 rounded-2xl sm:rounded-[24px] p-3.5 sm:p-5 shadow-[0_10px_30px_rgba(219,39,119,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2 sm:p-2.5 shrink-0 rounded-full border ${alert.status === "Resolved" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-pink-500/20 text-pink-500 border-pink-500/30"}`}>
              {alert.status === "Resolved" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <Navigation className="h-5 w-5 animate-pulse" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-foreground font-headline tracking-tighter text-base sm:text-lg truncate">
                {alert.emergencyType} — Live Tracking
              </h3>
              <p className="text-xs text-on-surface-variant/70 font-body flex items-center gap-1.5 mt-0.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${alert.status === "Resolved" ? "bg-emerald-400" : "bg-pink-500 animate-pulse"}`}
                ></span>
                {alert.status === "Resolved"
                  ? "Incident Resolved"
                  : isHelper
                    ? "Broadcasting your location"
                    : "Tracking responder location"}
              </p>
            </div>
          </div>

          {/* Live Stats Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            {distanceKm != null && (
              <div className="flex items-center gap-1.5 bg-muted border border-pink-500/20 rounded-full px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-pink-400" />
                <span className="text-xs font-bold text-foreground font-headline">{distanceKm.toFixed(2)} km</span>
              </div>
            )}
            {eta != null && (
              <div className="flex items-center gap-1.5 bg-muted border border-emerald-500/20 rounded-full px-3 py-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-xs font-bold text-foreground font-headline">{eta}</span>
              </div>
            )}
            {alert.status !== "Resolved" && (
              <div className="flex items-center gap-1.5 bg-muted border border-cyan-500/20 rounded-full px-3 py-1.5 animate-pulse">
                <Radio className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-xs font-bold text-cyan-300 font-headline">LIVE</span>
              </div>
            )}
          </div>

          {error && (
            <Badge variant="destructive" className="bg-red-500/20 text-red-400 border-red-500/50">
              {error}
            </Badge>
          )}

          {/* Finish SOS Button — visible to sender or helper */}
          {alert.status !== "Resolved" && (isHelper || isRequester) && (
            <Button
              onClick={async () => {
                if (!confirm("Are you sure you want to mark this SOS as resolved?")) return;
                setResolving(true);
                const res = await resolveSOSAlertAction(alert.id);
                setResolving(false);
                if (res.success) {
                  setAlert((prev) => ({ ...prev, status: "Resolved" }));
                } else {
                  setError(res.message || "Failed to resolve");
                }
              }}
              disabled={resolving}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-headline font-bold rounded-full px-5 py-2 shadow-[0_0_20px_rgba(52,211,153,0.3)] transition-all hover:shadow-[0_0_30px_rgba(52,211,153,0.5)]"
            >
              {resolving ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Resolving…</>
              ) : (
                <><CheckCircle2 className="h-4 w-4 mr-2" /> Finish SOS</>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Map Container */}
      {waitingForLocation ? (
        <div className="relative h-[52dvh] min-h-[300px] sm:h-[460px] lg:h-[600px] w-full rounded-2xl sm:rounded-[32px] overflow-hidden border border-outline-variant/20 shadow-xl flex items-center justify-center bg-background">
          <div className="text-center p-6 space-y-3">
            <div className="w-12 h-12 mx-auto border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin"></div>
            <p className="font-semibold text-white font-headline">Acquiring Location…</p>
            <p className="text-xs text-on-surface-variant/60">Please allow location access when prompted.</p>
          </div>
        </div>
      ) : (
        <div className="relative h-[52dvh] min-h-[300px] sm:h-[460px] lg:h-[600px] w-full rounded-2xl sm:rounded-[32px] overflow-hidden border border-outline-variant/20 shadow-xl group">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-black/20 to-transparent pointer-events-none z-10"></div>

          {/* Distance overlay card */}
          {distanceKm != null && eta != null && (
            <div className="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1.5rem)] glass-panel backdrop-blur-2xl border border-pink-500/30 rounded-2xl px-3.5 py-2 sm:px-5 sm:py-3 shadow-[0_10px_40px_rgba(219,39,119,0.15)]">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="text-center">
                  <p className="text-lg sm:text-2xl font-bold text-foreground font-headline tracking-tighter whitespace-nowrap">{eta}</p>
                  <p className="text-[10px] uppercase tracking-widest text-pink-400 font-bold">ETA</p>
                </div>
                <div className="w-px h-8 sm:h-10 bg-pink-500/20"></div>
                <div className="text-center">
                  <p className="text-lg sm:text-2xl font-bold text-foreground font-headline tracking-tighter whitespace-nowrap">{distanceKm.toFixed(1)}<span className="text-xs sm:text-sm ml-0.5 text-pink-400">km</span></p>
                  <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-bold">AWAY</p>
                </div>
              </div>
            </div>
          )}

          <Map
            ref={mapRef}
            mapLib={maplibregl}
            initialViewState={{
              longitude: centerLng,
              latitude: centerLat,
              zoom: 14,
            }}
            style={{ width: "100%", height: "100%" }}
            mapStyle={MAP_STYLE}
            onLoad={() => setMapReady(true)}
          >
            {/* Route Line */}
            {routeGeoJSON && (
              <Source id="route" type="geojson" data={routeGeoJSON}>
                <Layer
                  id="route-line-bg"
                  type="line"
                  paint={{
                    "line-color": "#ec4899",
                    "line-width": 5,
                    "line-opacity": 0.15,
                  }}
                />
                <Layer
                  id="route-line"
                  type="line"
                  paint={{
                    "line-color": "#ec4899",
                    "line-width": 3,
                    "line-opacity": 0.8,
                    "line-dasharray": [2, 2],
                  }}
                />
              </Source>
            )}

            {/* SOS Marker (Emergency Location) */}
            {sosLat != null && sosLng != null && (
              <Marker longitude={sosLng} latitude={sosLat} anchor="center">
                <div className="relative flex flex-col items-center group cursor-pointer">
                  {/* Pulse ring */}
                  <div className="absolute w-16 h-16 bg-pink-500/20 rounded-full animate-ping"></div>
                  <div className="absolute w-12 h-12 bg-pink-500/10 rounded-full animate-pulse"></div>
                  {/* Pin */}
                  <div className="relative w-11 h-11 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center border-[3px] border-white shadow-[0_0_20px_rgba(236,72,153,0.6)] z-10">
                    <ShieldAlert className="w-5 h-5 text-white" />
                  </div>
                  {/* Label */}
                  <div className="mt-2 bg-[rgba(4,8,18,0.95)] border border-pink-500/30 text-white text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap font-headline font-bold shadow-lg z-10">
                    🆘 Emergency
                  </div>
                </div>
              </Marker>
            )}

            {/* Helper Marker (Responder — Moving) */}
            {helperLat != null && helperLng != null && (
              <Marker longitude={helperLng} latitude={helperLat} anchor="center">
                <div className="relative flex flex-col items-center group cursor-pointer" style={{ transition: "transform 1.5s ease-in-out" }}>
                  {/* Pulse ring */}
                  <div className="absolute w-14 h-14 bg-emerald-500/20 rounded-full animate-ping"></div>
                  {/* Pin */}
                  <div className="relative w-11 h-11 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center border-[3px] border-white shadow-[0_0_20px_rgba(52,211,153,0.6)] z-10">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  {/* Label */}
                  <div className="mt-2 bg-[rgba(4,8,18,0.95)] border border-emerald-500/30 text-emerald-400 text-[10px] py-1 px-2.5 rounded-lg whitespace-nowrap font-headline font-bold shadow-lg z-10">
                    {isHelper ? "📍 You" : "🦸 Responder"}
                  </div>
                </div>
              </Marker>
            )}

            <NavigationControl position="bottom-right" />
          </Map>
        </div>
      )}

      {/* Bottom Info Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-background border border-outline-variant/10 rounded-2xl p-3 sm:p-4 text-center min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-bold">Emergency</p>
          <p className="text-xs sm:text-sm font-black text-pink-400 font-headline mt-1 break-words">{alert.emergencyType}</p>
        </div>
        <div className="bg-background border border-outline-variant/10 rounded-2xl p-3 sm:p-4 text-center min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-bold">Status</p>
          <p className={`text-xs sm:text-sm font-black font-headline mt-1 ${alert.status === "Resolved" ? "text-emerald-400" : alert.status === "Accepted" ? "text-amber-400" : "text-pink-400"}`}>
            {alert.status}
          </p>
        </div>
        <div className="bg-background border border-outline-variant/10 rounded-2xl p-3 sm:p-4 text-center min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-bold">Responder</p>
          <p className="text-xs sm:text-sm font-black text-emerald-400 font-headline mt-1 truncate">{alert.acceptedByName || "Pending…"}</p>
        </div>
        <div className="bg-background border border-outline-variant/10 rounded-2xl p-3 sm:p-4 text-center min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-bold">Alerted</p>
          <p className="text-xs sm:text-sm font-bold text-foreground font-headline mt-1">
            {new Date(alert.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
      </div>
    </div>
  );
}
