"use client";

import React, { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Property } from "../data/properties";

// ✅ Properly set default marker icons for all environments
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

type Props = {
  properties: Property[];
  onSelect: (p: Property) => void;
  onVisibleChange?: (visible: Property[]) => void;
};

export default function MapView({ properties, onSelect, onVisibleChange }: Props) {
  const mapRef = useRef<L.Map | null>(null);

  // ✅ Watch viewport changes to update visible markers
  function ViewportWatcher() {
    useMapEvents({
      moveend() {
        updateVisible();
      },
      zoomend() {
        updateVisible();
      },
    });
    return null;
  }

  // ✅ Function to detect visible properties in current bounds
  function updateVisible() {
    const map = mapRef.current;
    if (!map || !onVisibleChange) return;
    const bounds = map.getBounds();
    const visible = properties.filter((p) =>
      bounds.contains([p.lat, p.lng] as L.LatLngExpression)
    );
    onVisibleChange(visible);
  }

  // ✅ Update visible markers on first render
  useEffect(() => {
    if (!mapRef.current) return;
    const timer = setTimeout(updateVisible, 400);
    return () => clearTimeout(timer);
  }, [properties]);

  // ✅ Save viewed property info
  function handleMarkerClick(p: Property) {
    try {
      const raw = sessionStorage.getItem("lastViewedProperties");
      const arr: (number | string)[] = raw ? JSON.parse(raw) : [];
      const unique = [p.id, ...arr.filter((x) => x !== p.id)].slice(0, 10);
      sessionStorage.setItem("lastViewedProperties", JSON.stringify(unique));
    } catch {
      // ignore sessionStorage errors
    }
    onSelect(p);
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* ✅ MapContainer safely created and destroyed */}
      <MapContainer
        key="leaflet-map" // helps prevent DOM reuse errors
        center={[12.9141, 74.856] as L.LatLngExpression}
        zoom={13}
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "12px",
          overflow: "hidden",
        }}
        // @ts-expect-error Leaflet typings mismatch
        whenCreated={(map: L.Map) => {
          if (mapRef.current && (mapRef.current as any)._container) {
            // ✅ Fix: destroy old map before reusing
            (mapRef.current as any)._container._leaflet_id = null;
          }
          mapRef.current = map;
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ViewportWatcher />

        {properties.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat, p.lng] as L.LatLngExpression}
            eventHandlers={{
              click: () => handleMarkerClick(p),
            }}
          >
            <Popup minWidth={220}>
              <div style={{ width: 220 }}>
                <img
                  src={p.image}
                  alt={p.title}
                  style={{
                    width: "100%",
                    height: 110,
                    objectFit: "cover",
                    borderRadius: 6,
                  }}
                />
                <h4 style={{ margin: "8px 0 4px" }}>{p.title}</h4>
                <div style={{ fontWeight: 700 }}>₹{p.price.toLocaleString("en-IN")}</div>

                <div style={{ fontSize: 13, color: "#555" }}>{p.type}</div>
                <p style={{ marginTop: 8, fontSize: 13, color: "#333" }}>
                  {p.description}
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <a
                    href={`/property/${p.id}`}
                    onClick={() => handleMarkerClick(p)}
                    style={{
                      padding: "6px 8px",
                      background: "#1976d2",
                      color: "#fff",
                      borderRadius: 6,
                      textDecoration: "none",
                    }}
                  >
                    Open
                  </a>
                  <button
                    onClick={() => handleMarkerClick(p)}
                    style={{
                      padding: "6px 8px",
                      border: "1px solid #ccc",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                  >
                    Mark viewed
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
