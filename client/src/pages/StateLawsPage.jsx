import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, BookOpen, CheckCircle, ChevronDown, ExternalLink, Gavel, Leaf, Library, MapPin, Search } from 'lucide-react';
import { stateLaws } from '@/data/stateLaws';
import { INPUT_CLASS } from '@/components/ui/Field';
import { PageHeader } from '@/components/ui/PageHeader';
import { Stagger, StaggerItem } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';

function StateDetails({ stateName, uniqueBiodiversity, keyLawsAndRestrictions, conservationEfforts, locationFocus }) {
  return (
    <Stagger className="flex flex-col gap-8 border-t border-gray-100 px-5 pt-6 pb-7 md:px-8">
      {locationFocus && (
        <StaggerItem as="p" className="m-0 flex items-center gap-2 text-sm text-gray-600">
          <MapPin className="h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
          <span>
            <span className="font-semibold text-gray-800">Location focus:</span> {locationFocus.name} (
            {locationFocus.coordinates})
          </span>
        </StaggerItem>
      )}

      <StaggerItem as="section" className="flex flex-col gap-3">
        <h3 className="m-0 flex items-center gap-2 text-lg font-bold text-gray-800">
          <BookOpen className="h-5 w-5 text-blue-600" aria-hidden="true" />
          Unique biodiversity of {stateName}
        </h3>
        <ul className="m-0 flex flex-wrap gap-2 p-0">
          {uniqueBiodiversity.map((item) => (
            <li key={item} className="list-none rounded-full bg-green-50 px-3 py-1.5 text-sm text-green-800">
              {item}
            </li>
          ))}
        </ul>
        <p className="m-0 flex items-start gap-2 text-sm text-gray-600">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-500" aria-hidden="true" />
          Many of these species are fragile and threatened by habitat loss, climate change and human activity.
        </p>
      </StaggerItem>

      <StaggerItem as="section" className="flex flex-col gap-3">
        <h3 className="m-0 flex items-center gap-2 text-lg font-bold text-gray-800">
          <Gavel className="h-5 w-5 text-blue-600" aria-hidden="true" />
          Key laws and restrictions
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {keyLawsAndRestrictions.map((law) => (
            <div
              key={law.title}
              className="flex flex-col gap-2 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-100 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
            >
              <span className="font-semibold text-gray-800">{law.title}</span>
              <span className="text-sm text-gray-600">{law.description}</span>
              {law.link ? (
                <a
                  href={law.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  Learn more
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="mt-auto pt-1 text-sm text-gray-400">Link not available</span>
              )}
            </div>
          ))}
        </div>
      </StaggerItem>

      <StaggerItem as="section" className="flex flex-col gap-3">
        <h3 className="m-0 text-lg font-bold text-gray-800">Conservation efforts</h3>
        <ul className="m-0 flex flex-col gap-2 p-0">
          {conservationEfforts.map((effort) => (
            <li key={effort} className="flex list-none items-start gap-2 text-[15px] text-gray-700">
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
              {effort}
            </li>
          ))}
        </ul>
      </StaggerItem>

      <StaggerItem as="p" className="m-0 rounded-xl bg-gray-100 p-4 text-sm text-gray-600">
        <span className="font-bold">Disclaimer:</span> This information is for general awareness. Always refer to
        official government sources and legal experts for definitive guidance.
      </StaggerItem>
    </Stagger>
  );
}

export default function StateLawsPage() {
  // Track the open card by name, not list index: with an index, filtering the
  // list made a *different* state's card appear open.
  const [openState, setOpenState] = useState(null);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? stateLaws.filter((s) => s.stateName.toLowerCase().includes(q)) : stateLaws;
  }, [query]);

  return (
    <>
      <PageHeader
        eyebrow="State Laws"
        title="Conservation laws by state"
        icon={Library}
        width="max-w-[1100px]"
        description="Biodiversity and conservation laws, restrictions and efforts for each state and union territory."
      >
        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a state…"
            aria-label="Search states"
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
      </PageHeader>

      <section className="px-5 py-10 md:px-[60px] md:py-14">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-3">
          <p className="m-0 mb-2 text-sm text-gray-500" aria-live="polite">
            Showing {filtered.length} of {stateLaws.length} states &amp; union territories
          </p>

          {filtered.length === 0 ? (
            <p className="m-0 rounded-2xl bg-gray-100 p-8 text-center text-gray-600">
              No states match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <AnimatePresence initial={false}>
              {filtered.map((state, i) => {
                const isOpen = openState === state.stateName;
                const panelId = `state-${i}`;
                return (
                  <motion.article
                    key={state.stateName}
                    layout="position"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i * 0.03, 0.3) } }}
                    exit={{ opacity: 0 }}
                    className={`overflow-hidden rounded-2xl bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)] ring-1 transition-shadow hover:shadow-[0_12px_24px_rgba(30,64,175,0.1)] ${
                      isOpen ? 'ring-blue-300' : 'ring-gray-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenState(isOpen ? null : state.stateName)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="group flex w-full items-center gap-4 px-5 py-4 text-left md:px-8 md:py-5"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-transform duration-300 group-hover:scale-110">
                        <Leaf className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-lg font-bold text-gray-800">{state.stateName}</span>
                        <span className="truncate text-sm text-gray-500">{state.uniqueBiodiversity[0]}</span>
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-gray-400 transition-transform duration-300 group-hover:text-blue-600 ${
                          isOpen ? 'rotate-180 text-blue-600' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <StateDetails {...state} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </section>
    </>
  );
}
