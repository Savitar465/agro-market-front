"use client";

import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { type ReactNode, useEffect, useMemo, useRef } from "react";

// Fix for default marker icon in Leaflet + Next.js
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Solid dot for the user's own position, visually distinct from seller pins.
const UserIcon = L.divIcon({
  className: "",
  html: '<span style="display:block;width:16px;height:16px;border-radius:9999px;background:var(--ink);border:3px solid var(--surface);box-shadow:0 0 0 2px var(--ring), 0 1px 4px rgba(0,0,0,.4)"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

// Highlighted pin for the currently selected marker (discovery map). Larger and
// brand-colored so the selection stands out against the default pins.
const SelectedIcon = L.divIcon({
  className: "",
  html: '<span style="display:block;width:22px;height:22px;border-radius:9999px;background:var(--primary);border:4px solid var(--surface);box-shadow:0 0 0 3px var(--primary-soft), 0 2px 8px rgba(0,0,0,.45)"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

export interface MapMarker {
  position: [number, number];
  label: string;
  id?: string;
  /** Optional link rendered inside the popup (e.g. a product page). */
  href?: string;
  /** Optional custom popup body; overrides the default label/href block. */
  popup?: ReactNode;
}

interface MapProps {
  center: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  /** The user's own position, rendered as a blue dot. */
  userPosition?: [number, number] | null;
  /** Fit the viewport to all markers (and the user) instead of using center/zoom. */
  fitToMarkers?: boolean;
  /** Id of the marker to highlight + pan to (and open its popup). */
  selectedId?: string | null;
  /** Called with the marker id when a pin is clicked. */
  onMarkerSelect?: (id: string) => void;
}

/** Pans to the selected marker and opens its popup whenever the selection changes. */
function SelectionFlyTo({
  selectedId,
  markers,
  markerRefs,
}: {
  selectedId?: string | null;
  markers: MapMarker[];
  markerRefs: React.MutableRefObject<Record<string, L.Marker>>;
}) {
  const map = useMap();
  // Read markers through a ref so the effect only fires on selection change,
  // not on every re-render (markers is a fresh array each render).
  const markersRef = useRef(markers);
  markersRef.current = markers;

  useEffect(() => {
    if (!selectedId) return;
    const marker = markersRef.current.find((m) => m.id === selectedId);
    if (!marker) return;
    map.flyTo(marker.position, Math.max(map.getZoom(), 13), { duration: 0.6 });
    const instance = markerRefs.current[selectedId];
    if (instance) instance.openPopup();
  }, [selectedId, map, markerRefs]);

  return null;
}

function ChangeView({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  // Re-fit only when the actual coordinates change, not on every render.
  const key = JSON.stringify(points);
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 13);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 14 });
    // biome-ignore lint/correctness/useExhaustiveDependencies: key is the stable identity of points
  }, [key, map]);
  return null;
}

export default function Map({
  center,
  zoom = 13,
  markers = [],
  userPosition = null,
  fitToMarkers = false,
  selectedId = null,
  onMarkerSelect,
}: MapProps) {
  const markerRefs = useRef<Record<string, L.Marker>>({});
  const boundPoints = useMemo(() => {
    const points = markers.map((m) => m.position);
    if (userPosition) points.push(userPosition);
    return points;
  }, [markers, userPosition]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{
        height: "100%",
        width: "100%",
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid var(--border)",
      }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {fitToMarkers && boundPoints.length > 0 ? (
        <FitBounds points={boundPoints} />
      ) : (
        <ChangeView center={center} zoom={zoom} />
      )}
      <SelectionFlyTo
        selectedId={selectedId}
        markers={markers}
        markerRefs={markerRefs}
      />
      {userPosition && (
        <Marker position={userPosition} icon={UserIcon}>
          <Popup>
            <span style={{ fontWeight: 600 }}>Estás aquí</span>
          </Popup>
        </Marker>
      )}
      {markers.map((marker, index) => (
        <Marker
          key={marker.id || index}
          position={marker.position}
          icon={
            marker.id && marker.id === selectedId ? SelectedIcon : DefaultIcon
          }
          ref={(instance) => {
            if (marker.id) {
              if (instance) {
                markerRefs.current[marker.id] = instance;
              } else {
                delete markerRefs.current[marker.id];
              }
            }
          }}
          eventHandlers={
            marker.id && onMarkerSelect
              ? { click: () => onMarkerSelect(marker.id as string) }
              : undefined
          }
        >
          <Popup>
            {marker.popup ?? (
              <>
                <span
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--ink)",
                  }}
                >
                  {marker.label}
                </span>
                {marker.href && (
                  <a
                    href={marker.href}
                    className="agro-textlink"
                    style={{ marginTop: 4, display: "inline-flex" }}
                  >
                    Ver más →
                  </a>
                )}
              </>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
