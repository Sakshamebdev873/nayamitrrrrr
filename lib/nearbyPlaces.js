/**
 * Helpers for the "nearby courts and police stations" lookup, which asks
 * OpenStreetMap's Overpass API. Kept free of Express so they are easy to test.
 */

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Straight-line ("as the crow flies") distance between two points, in km. */
export function distanceKm(from, to) {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

/** The OpenStreetMap amenity tags searched for, and the type name the API returns for each. */
export const PLACE_TYPES = { courthouse: 'court', police: 'police' };

/**
 * Overpass QL for courthouses and police stations within `radiusKm` of a point.
 * `nwr` covers buildings mapped as areas (ways/relations), not just single
 * points; `out center` gives those a centre coordinate.
 */
export function buildOverpassQuery({ lat, lng, radiusKm }) {
  const around = `around:${Math.round(radiusKm * 1000)},${lat},${lng}`;
  const clauses = Object.keys(PLACE_TYPES)
    .map((amenity) => `nwr["amenity"="${amenity}"](${around});`)
    .join('');
  return `[out:json][timeout:15];(${clauses});out center tags;`;
}

/** A one-line address from OpenStreetMap's addr:* tags, or null. */
function formatAddress(tags) {
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
  const parts = [street, tags['addr:suburb'], tags['addr:city'] || tags['addr:district'], tags['addr:postcode']];
  const address = parts.filter(Boolean).join(', ');
  return address || tags['addr:full'] || null;
}

/**
 * Turns Overpass elements into places sorted nearest first, at most `limit`.
 * Elements without coordinates or of an unknown type are dropped.
 */
export function toPlaces(elements = [], origin, limit = 60) {
  const places = [];
  for (const element of elements) {
    const tags = element.tags ?? {};
    const type = PLACE_TYPES[tags.amenity];
    const lat = element.lat ?? element.center?.lat;
    const lng = element.lon ?? element.center?.lon;
    if (!type || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    places.push({
      id: `${element.type}/${element.id}`,
      name: tags.name || tags['name:en'] || (type === 'court' ? 'Court (name not listed)' : 'Police station (name not listed)'),
      type,
      lat,
      lng,
      distanceKm: Math.round(distanceKm(origin, { lat, lng }) * 10) / 10,
      address: formatAddress(tags),
      phone: tags.phone || tags['contact:phone'] || null,
    });
  }
  return places.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, limit);
}
