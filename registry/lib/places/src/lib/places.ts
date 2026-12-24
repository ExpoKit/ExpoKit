import { useEffect, useRef, useState } from 'react';

/** `[longitude, latitude]`, as in MapView. */
type Point = [number, number];

export interface FoundPlace {
  id: string;
  name: string;
  detail?: string;
  coordinate: Point;
}

/** Looks places up. Write your own around Google, Mapbox or your server, or start with `photon()`. */
export interface PlaceFinder {
  /** Places matching the text, best first. `near` puts closer ones higher. */
  search: (query: string, near?: Point) => Promise<FoundPlace[]>;
  /** The address at a coordinate, or null. */
  describe: (coordinate: Point) => Promise<FoundPlace | null>;
  /** Credit your provider asks you to show with the results. */
  credit?: string;
}

export interface PhotonOptions {
  /** Only find places in this country, as a two-letter code: 'IN', 'US'. */
  country?: string;
  /** Your own Photon server. */
  url?: string;
  /** Results per search (default 6). */
  limit?: number;
}

type Feature = { geometry: { coordinates: Point }; properties: Record<string, string | number | undefined> };

function toPlace({ geometry, properties: p }: Feature): FoundPlace | null {
  const street = [p.housenumber, p.street].filter(Boolean).join(' ');
  const parts = [p.name, street, p.locality ?? p.district, p.city, [p.state, p.postcode].filter(Boolean).join(' '), p.country]
    .map((part) => String(part ?? ''))
    .filter((part, i, all) => part && all.indexOf(part) === i);
  const [name, ...rest] = parts;
  if (!name) return null;
  return { id: `${p.osm_type}${p.osm_id}`, name, detail: rest.slice(0, 4).join(', '), coordinate: geometry.coordinates };
}

/**
 * OpenStreetMap search with no API key. The public server is shared and has no uptime promise: fine for building
 * and demos, but host Photon yourself or write a finder for your provider before you launch.
 */
export function photon({ country, url = 'https://photon.komoot.io', limit = 6 }: PhotonOptions = {}): PlaceFinder {
  const ask = async (path: string, params: Record<string, string | number>) => {
    const query = Object.entries(params).map(([key, value]) => `${key}=${encodeURIComponent(value)}`);
    const response = await fetch(`${url}/${path}?${query.join('&')}`);
    if (!response.ok) throw new Error(`Place search failed (${response.status})`);
    const { features = [] } = (await response.json()) as { features?: Feature[] };
    const places = features.map(toPlace).filter((place) => place !== null);
    return places.filter((place, i) => places.findIndex((other) => other.id === place.id) === i);
  };
  return {
    search: (q, near) =>
      ask('api/', { q, limit, ...(country ? { countrycode: country } : null), ...(near ? { lon: near[0], lat: near[1] } : null) }),
    describe: async ([lon, lat]) => (await ask('reverse', { lon, lat }))[0] ?? null,
    credit: 'Search by Photon, © OpenStreetMap',
  };
}

export type PlaceSearchStatus = 'idle' | 'loading' | 'done' | 'error';

/** Searches as the text changes, once typing pauses. Keeps the last results up while the next ones load. */
export function usePlaceSearch(finder: PlaceFinder | undefined, query: string, near?: Point) {
  const text = query.trim();
  const latest = useRef({ finder, near });
  useEffect(() => {
    latest.current = { finder, near };
  });
  const [found, setFound] = useState<{ text: string; places: FoundPlace[]; failed: boolean }>({ text: '', places: [], failed: false });
  const active = !!finder && text.length > 1;

  useEffect(() => {
    if (!active) return;
    // A slow answer for older text must not replace a newer one.
    let current = true;
    const timer = setTimeout(() => {
      latest.current.finder
        ?.search(text, latest.current.near)
        .then((places) => current && setFound({ text, places, failed: false }))
        .catch(() => current && setFound({ text, places: [], failed: true }));
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [active, text]);

  const status: PlaceSearchStatus = !active ? 'idle' : found.text !== text ? 'loading' : found.failed ? 'error' : 'done';
  return { places: active ? found.places : [], status };
}
