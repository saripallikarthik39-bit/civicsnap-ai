import React, { useEffect, useRef } from 'react';
import { CivicReport } from '../types';

declare global {
  interface Window {
    L: any;
  }
}

interface Props {
  reports: CivicReport[];
  selectedLat?: number;
  selectedLng?: number;
  onSelectLocation?: (lat: number, lng: number, streetName?: string) => void;
  height?: string;
}

export const WorldMap: React.FC<Props> = ({
  reports,
  selectedLat,
  selectedLng,
  onSelectLocation,
  height = '340px',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const pickMarkerRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current || !window.L || mapRef.current) return;
    const L = window.L;

    const map = L.map(containerRef.current, {
      worldCopyJump: true,
      minZoom: 2,
    }).setView([16.5062, 80.648], 13);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', async (e: any) => {
      const { lat, lng } = e.latlng;
      let streetName = '';
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
        );
        const data = await res.json();
        const addr = data.address || {};
        streetName = [addr.road, addr.suburb || addr.neighbourhood, addr.city || addr.town]
          .filter(Boolean)
          .join(', ');
      } catch {
        streetName = '';
      }
      if (onSelectLocation) {
        onSelectLocation(lat, lng, streetName || undefined);
      }
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !window.L) return;
    const L = window.L;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    reports.forEach((r) => {
      if (r.lat === undefined || r.lng === undefined) return;
      const color =
        r.status === 'Completed'
          ? '#059669'
          : r.severity === 'Critical'
            ? '#DC2626'
            : '#D97706';

      const marker = L.circleMarker([r.lat, r.lng], {
        radius: 9,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        fillOpacity: 0.95,
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:sans-serif;font-size:12px;">
            <strong>${r.category}</strong> (${r.status})<br/>
            <span>${r.location}</span><br/>
            <span style="color:#059669;">${r.department}</span>
          </div>`
        );
      markersRef.current.push(marker);
    });
  }, [reports]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !window.L) return;
    const L = window.L;

    if (pickMarkerRef.current) {
      pickMarkerRef.current.remove();
      pickMarkerRef.current = null;
    }

    if (selectedLat !== undefined && selectedLng !== undefined) {
      pickMarkerRef.current = L.circleMarker([selectedLat, selectedLng], {
        radius: 10,
        fillColor: '#EA580C',
        color: '#0C0A09',
        weight: 2.5,
        fillOpacity: 0.95,
      })
        .addTo(map)
        .bindPopup('Pinned Complaint Location')
        .openPopup();
    }
  }, [selectedLat, selectedLng]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-stone-300 bg-white">
      <div ref={containerRef} style={{ height, width: '100%' }} className="z-10" />
      <div className="absolute top-3 right-3 z-20 flex gap-1.5">
        <button
          type="button"
          onClick={() => mapRef.current?.setView([16.5062, 80.648], 14)}
          className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-medium shadow-md cursor-pointer"
        >
          Street View
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.setView([20, 0], 2)}
          className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-medium shadow-md cursor-pointer"
        >
          World View
        </button>
      </div>
      <div className="absolute bottom-2 left-2 z-20 flex items-center gap-3 bg-white/95 px-2.5 py-1 rounded-lg border border-stone-200 text-[10px] font-medium text-stone-700">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Critical
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" /> Dispatched
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> Completed
        </span>
      </div>
    </div>
  );
};
