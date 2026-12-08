import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildOverpassQuery, distanceKm, toPlaces } from '../lib/nearbyPlaces.js';

const CONNAUGHT_PLACE = { lat: 28.6315, lng: 77.2167 };
const INDIA_GATE = { lat: 28.6129, lng: 77.2295 };

describe('distanceKm', () => {
  it('is zero for the same point', () => {
    assert.equal(distanceKm(CONNAUGHT_PLACE, CONNAUGHT_PLACE), 0);
  });

  it('matches a known distance (Connaught Place to India Gate, about 2.4 km)', () => {
    const km = distanceKm(CONNAUGHT_PLACE, INDIA_GATE);
    assert.ok(km > 2.2 && km < 2.6, `got ${km}`);
  });
});

describe('buildOverpassQuery', () => {
  it('searches courts and police within the radius, including mapped areas', () => {
    const query = buildOverpassQuery({ lat: 28.6, lng: 77.2, radiusKm: 2.5 });
    assert.match(query, /nwr\["amenity"="courthouse"\]\(around:2500,28\.6,77\.2\)/);
    assert.match(query, /nwr\["amenity"="police"\]\(around:2500,28\.6,77\.2\)/);
    assert.match(query, /out center tags;$/);
  });
});

describe('toPlaces', () => {
  const elements = [
    { type: 'node', id: 1, lat: INDIA_GATE.lat, lon: INDIA_GATE.lng, tags: { amenity: 'police', name: 'Far Station' } },
    {
      type: 'way',
      id: 2,
      center: { lat: 28.632, lon: 77.217 },
      tags: {
        amenity: 'courthouse',
        name: 'Near Court',
        phone: '+91 11 0000 0000',
        'addr:street': 'Main Road',
        'addr:city': 'New Delhi',
        'addr:postcode': '110001',
      },
    },
    { type: 'node', id: 3, tags: { amenity: 'police', name: 'No coordinates' } },
    { type: 'node', id: 4, lat: 28.62, lon: 77.21, tags: { amenity: 'school', name: 'Not a court' } },
    { type: 'node', id: 5, lat: 28.62, lon: 77.21, tags: { amenity: 'police' } },
  ];

  it('keeps only courts and police with coordinates, nearest first', () => {
    const places = toPlaces(elements, CONNAUGHT_PLACE);
    assert.deepEqual(
      places.map((p) => p.id),
      ['way/2', 'node/5', 'node/1'],
    );
  });

  it('uses the centre of areas and fills in type, address, phone and distance', () => {
    const [court] = toPlaces(elements, CONNAUGHT_PLACE);
    assert.equal(court.type, 'court');
    assert.equal(court.name, 'Near Court');
    assert.equal(court.lat, 28.632);
    assert.equal(court.address, 'Main Road, New Delhi, 110001');
    assert.equal(court.phone, '+91 11 0000 0000');
    assert.equal(court.distanceKm, 0.1);
  });

  it('names unnamed places by their type', () => {
    const unnamed = toPlaces(elements, CONNAUGHT_PLACE).find((p) => p.id === 'node/5');
    assert.equal(unnamed.name, 'Police station (name not listed)');
    assert.equal(unnamed.address, null);
  });

  it('respects the limit and copes with no elements', () => {
    assert.equal(toPlaces(elements, CONNAUGHT_PLACE, 1).length, 1);
    assert.deepEqual(toPlaces(undefined, CONNAUGHT_PLACE), []);
  });
});
