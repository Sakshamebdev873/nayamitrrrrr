import { useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Landmark, LocateFixed, MapPin, MapPinOff, Navigation, Phone, RotateCw, Shield, Siren } from 'lucide-react';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { ROUTES } from '@/constants/routes';
import { EASE } from '@/constants/motion';

const RADIUS_OPTIONS = [2, 5, 10, 25];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'court', label: 'Courts' },
  { id: 'police', label: 'Police stations' },
];

const TYPE_DETAILS = {
  court: { label: 'Court', icon: Landmark, badge: 'bg-blue-100 text-blue-700' },
  police: { label: 'Police station', icon: Shield, badge: 'bg-gray-200 text-gray-700' },
};

const GEOLOCATION_ERRORS = {
  1: 'Location access was blocked. Allow location for this site in your browser settings, then try again.',
  2: 'Your location could not be found. Check that location services are on, then try again.',
  3: 'Finding your location took too long. Please try again.',
};

/** The browser's current position as { lat, lng }. Rejects with a readable message. */
function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('This browser cannot share your location.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      (error) => reject(new Error(GEOLOCATION_ERRORS[error.code] ?? 'Could not get your location.')),
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 5 * 60 * 1000 },
    );
  });
}

const formatDistance = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);
const directionsUrl = ({ lat, lng }) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
const mapUrl = ({ lat, lng }) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;

function PlaceCard({ place }) {
  const { label, icon: Icon, badge } = TYPE_DETAILS[place.type];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="flex flex-col gap-4 rounded-2xl border-2 border-transparent bg-white p-5 shadow-sm transition-colors hover:border-blue-200"
    >
      <div className="flex items-start gap-3.5">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] ${badge}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="m-0 text-[17px] leading-snug font-bold text-gray-800">{place.name}</h3>
          <span className="text-sm text-gray-500">
            {label} · <strong className="font-semibold text-gray-700">{formatDistance(place.distanceKm)}</strong> away
          </span>
          {place.address && <span className="mt-1 text-sm text-gray-600">{place.address}</span>}
        </div>
      </div>
      <div className="mt-auto flex flex-wrap gap-2">
        <a
          href={directionsUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <Navigation className="h-4 w-4" aria-hidden="true" />
          Directions
        </a>
        <a
          href={mapUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          Map
        </a>
        {place.phone && (
          <a
            href={`tel:${place.phone.replace(/[^\d+]/g, '')}`}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call
          </a>
        )}
      </div>
    </motion.li>
  );
}

export default function NearbyHelpPage() {
  const [radiusKm, setRadiusKm] = useState(5);
  const [filter, setFilter] = useState('all');
  // 'idle' -> 'locating' -> 'searching' -> 'done' | 'error'
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [places, setPlaces] = useState([]);
  const [searchedRadius, setSearchedRadius] = useState(null);

  const isBusy = status === 'locating' || status === 'searching';
  const counts = {
    all: places.length,
    court: places.filter((p) => p.type === 'court').length,
    police: places.filter((p) => p.type === 'police').length,
  };
  const shown = filter === 'all' ? places : places.filter((p) => p.type === filter);

  const search = async (radius = radiusKm) => {
    setError('');
    setStatus('locating');
    try {
      const origin = await getCurrentPosition();
      setStatus('searching');
      const { data } = await apiClient.post('/court', { ...origin, radiusKm: radius });
      setPlaces(data.results ?? []);
      setSearchedRadius(data.radiusKm ?? radius);
      setStatus('done');
    } catch (err) {
      setError(err.response ? getErrorMessage(err, 'Could not search nearby. Please try again.') : err.message);
      setStatus('error');
    }
  };

  const widenSearch = () => {
    const next = RADIUS_OPTIONS.find((r) => r > (searchedRadius ?? radiusKm));
    if (!next) return;
    setRadiusKm(next);
    search(next);
  };

  return (
    <>
      <PageHeader
        eyebrow="Nearby Help"
        title="Find courts and police stations near you"
        icon={MapPin}
        width="max-w-[1100px]"
        description="Share your location to see the closest courts and police stations, with directions. Your location is only used for this search and is not saved."
      />

      <section className="px-5 py-10 md:px-[60px] md:py-14">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8">
          {/* Emergency notice: this page is for finding a place, not for emergencies. */}
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0 flex items-center gap-3 text-[15px] text-red-800">
              <Siren className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="font-bold">In danger right now?</strong> Don&apos;t wait to find a station: call 112.
              </span>
            </p>
            <a
              href="tel:112"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call 112
            </a>
          </div>

          {/* Search controls */}
          <div className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100 md:flex-row md:items-end md:justify-between md:p-8">
            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="mb-2.5 p-0 text-sm font-medium text-gray-700">Search within</legend>
              <div className="flex flex-wrap gap-2">
                {RADIUS_OPTIONS.map((r) => (
                  <label
                    key={r}
                    className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-500/40 ${
                      radiusKm === r ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="radius"
                      value={r}
                      checked={radiusKm === r}
                      onChange={() => setRadiusKm(r)}
                      className="sr-only"
                    />
                    {r} km
                  </label>
                ))}
              </div>
            </fieldset>
            <motion.button
              type="button"
              onClick={() => search()}
              disabled={isBusy}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:bg-blue-400"
            >
              {isBusy ? <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" /> : <LocateFixed className="h-5 w-5" aria-hidden="true" />}
              {status === 'locating' ? 'Finding you…' : status === 'searching' ? 'Searching…' : status === 'done' ? 'Search again' : 'Use my location'}
            </motion.button>
          </div>

          <div aria-live="polite" className="flex flex-col gap-6">
            {status === 'searching' && (
              <p role="status" className="m-0 text-center text-sm text-gray-500">
                Searching the map. This can take up to a minute when the map service is busy…
              </p>
            )}

            {status === 'error' && (
              <p role="alert" className="m-0 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                <MapPinOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}

            {status === 'done' && places.length === 0 && (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-gray-100 p-10 text-center">
                <MapPinOff className="h-10 w-10 text-gray-400" aria-hidden="true" />
                <p className="m-0 font-semibold text-gray-800">Nothing found within {searchedRadius} km</p>
                <p className="m-0 max-w-md text-sm text-gray-600">
                  The map may not list every court or station in your area yet.
                </p>
                {RADIUS_OPTIONS.some((r) => r > searchedRadius) && (
                  <button
                    type="button"
                    onClick={widenSearch}
                    className="mt-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Search a wider area
                  </button>
                )}
              </div>
            )}

            {places.length > 0 && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
                    {FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={filter === f.id}
                        onClick={() => setFilter(f.id)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                          filter === f.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'
                        }`}
                      >
                        {f.label} <span className="tabular-nums opacity-75">({counts[f.id]})</span>
                      </button>
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">Nearest first, within {searchedRadius} km</span>
                </div>

                {shown.length === 0 ? (
                  <p className="m-0 rounded-xl bg-gray-100 p-6 text-center text-gray-600">
                    No {filter === 'court' ? 'courts' : 'police stations'} in this area.{' '}
                    {RADIUS_OPTIONS.some((r) => r > searchedRadius) && (
                      <button type="button" onClick={widenSearch} className="font-semibold text-blue-700 hover:underline">
                        Search a wider area
                      </button>
                    )}
                  </p>
                ) : (
                  <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
                    <AnimatePresence initial={false}>
                      {shown.map((place) => (
                        <PlaceCard key={place.id} place={place} />
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </>
            )}
          </div>

          <div className="flex flex-col gap-2 border-t border-gray-200 pt-6 text-sm text-gray-500">
            <p className="m-0">
              Not sure which court handles your case? Try the{' '}
              <Link to={ROUTES.settleOutOfCourt} className="font-semibold text-blue-700 hover:underline">
                Settle Out of Court
              </Link>{' '}
              guide first: many disputes never need a trial. For free legal aid, call NALSA on{' '}
              <a href="tel:15100" className="font-semibold text-blue-700 hover:underline">
                15100
              </a>
              .
            </p>
            <p className="m-0">
              Places and distances (straight-line) come from{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-blue-700"
              >
                © OpenStreetMap contributors
              </a>
              . Check timings with the office before you travel.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
