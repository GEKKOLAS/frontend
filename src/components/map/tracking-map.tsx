"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { TrackPointView } from "@/types/api";

interface TrackingMapProps {
  trail: TrackPointView[];
  latest: TrackPointView | null;
  pickup?: { lat: number; lng: number };
  dropoff?: { lat: number; lng: number };
}

// Dark raster style using Carto's free dark tiles — no API key required.
const DARK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    "carto-dark": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: "© OpenStreetMap © CARTO",
    },
  },
  layers: [
    { id: "bg", type: "background", paint: { "background-color": "#0B0E14" } },
    { id: "carto-dark", type: "raster", source: "carto-dark" },
  ],
};

export function TrackingMap({
  trail,
  latest,
  pickup,
  dropoff,
}: TrackingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const droneMarkerRef = useRef<maplibregl.Marker | null>(null);
  const readyRef = useRef(false);

  // Init map once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const start = latest ??
      pickup ?? { lat: 32.0853, lng: 34.7818 };

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: DARK_STYLE,
      center: [start.lng, start.lat],
      zoom: 11,
      attributionControl: { compact: true },
    });
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );

    map.on("load", () => {
      readyRef.current = true;

      // Flight path line (the trail flown so far).
      map.addSource("trail", {
        type: "geojson",
        data: { type: "Feature", geometry: { type: "LineString", coordinates: [] }, properties: {} },
      });
      map.addLayer({
        id: "trail-line",
        type: "line",
        source: "trail",
        paint: {
          "line-color": "#22D3EE",
          "line-width": 2.5,
          "line-opacity": 0.9,
        },
      });

      // Planned route pickup -> dropoff (dashed).
      if (pickup && dropoff) {
        map.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            geometry: {
              type: "LineString",
              coordinates: [
                [pickup.lng, pickup.lat],
                [dropoff.lng, dropoff.lat],
              ],
            },
            properties: {},
          },
        });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          paint: {
            "line-color": "#3B4252",
            "line-width": 1.5,
            "line-dasharray": [2, 2],
          },
        });

        addPinMarker(map, pickup, "#9CA3AF", "Pickup");
        addPinMarker(map, dropoff, "#F5A623", "Dropoff");
      }
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      readyRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update trail + drone position on new samples.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;

    const coords = trail.map((p) => [p.lng, p.lat]);
    const src = map.getSource("trail") as maplibregl.GeoJSONSource | undefined;
    src?.setData({
      type: "Feature",
      geometry: { type: "LineString", coordinates: coords },
      properties: {},
    });

    if (latest) {
      const lngLat: [number, number] = [latest.lng, latest.lat];
      if (!droneMarkerRef.current) {
        droneMarkerRef.current = new maplibregl.Marker({
          element: buildDroneEl(),
        })
          .setLngLat(lngLat)
          .addTo(map);
      } else {
        droneMarkerRef.current.setLngLat(lngLat);
      }
      // Rotate the drone element to match heading.
      const el = droneMarkerRef.current.getElement();
      const dot = el.querySelector<HTMLElement>("[data-heading]");
      if (dot) dot.style.transform = `rotate(${latest.headingDegrees}deg)`;

      map.easeTo({ center: lngLat, duration: 800 });
    }
  }, [trail, latest]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      style={{ minHeight: 420 }}
    />
  );
}

function buildDroneEl(): HTMLElement {
  const wrap = document.createElement("div");
  wrap.style.cssText =
    "position:relative;width:28px;height:28px;display:grid;place-items:center;";
  wrap.innerHTML = `
    <span style="position:absolute;width:28px;height:28px;border-radius:9999px;background:rgba(34,211,238,0.25);animation:pulse-ring 1.8s cubic-bezier(0.22,1,0.36,1) infinite;"></span>
    <span data-heading style="position:relative;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:14px solid #22D3EE;transition:transform .3s ease;"></span>
  `;
  return wrap;
}

function addPinMarker(
  map: maplibregl.Map,
  pos: { lat: number; lng: number },
  color: string,
  label: string,
) {
  const el = document.createElement("div");
  el.style.cssText = `width:10px;height:10px;border-radius:9999px;background:${color};box-shadow:0 0 0 3px ${color}33;`;
  el.title = label;
  new maplibregl.Marker({ element: el })
    .setLngLat([pos.lng, pos.lat])
    .addTo(map);
}
