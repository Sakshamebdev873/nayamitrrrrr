import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ExternalLink, LifeBuoy, Phone, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Reveal';
import { EASE } from '@/constants/motion';
import { HELPLINES, QUICK_TIPS, SAFETY_GROUPS, WEB_LINKS } from '@/data/safetyResources';

const toTelHref = (number) => `tel:${number.replace(/[^0-9]/g, '')}`;

function EmergencyDialog({ onClose }) {
  const closeRef = useRef(null);

  // Escape closes; focus starts on the close button; page scroll is locked while open.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="emergency-title"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.3, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 id="emergency-title" className="m-0 mb-5 flex items-center gap-2 text-2xl font-bold text-gray-800">
          <Phone className="h-6 w-6 text-red-600" aria-hidden="true" />
          Emergency helplines
        </h2>
        <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
          {HELPLINES.map((h) => (
            <li key={h.label}>
              <a
                href={toTelHref(h.number)}
                className="flex items-center justify-between gap-3 rounded-xl bg-gray-100 px-4 py-3 transition-colors hover:bg-red-50"
              >
                <span className="text-sm text-gray-700">{h.label}</span>
                <span className="font-bold text-red-600 tabular-nums">{h.number}</span>
              </a>
            </li>
          ))}
        </ul>
        <h3 className="m-0 mt-6 mb-3 text-lg font-bold text-gray-800">Important web links</h3>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {WEB_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:underline"
              >
                {l.label}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}

function SafetyCard({ group, isOpen, onToggle }) {
  const Icon = group.icon;
  const panelId = `safety-${group.key}`;
  return (
    <StaggerItem
      className={`overflow-hidden rounded-2xl bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] ring-1 transition-shadow hover:shadow-[0_12px_24px_rgba(30,64,175,0.12)] ${
        isOpen ? 'ring-blue-300' : 'ring-gray-100'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full items-center gap-4 p-5 text-left"
      >
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${group.tone}`}>
          <Icon aria-hidden="true" />
        </span>
        <span className="flex flex-1 flex-col">
          <span className="text-lg font-bold text-gray-800">{group.title}</span>
          <span className="text-sm text-gray-500">Helpline {group.helpline}</span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-blue-600' : ''}`}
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
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4 border-t border-gray-100 px-5 pt-4 pb-5">
              <ul className="m-0 list-disc space-y-1.5 pl-5 text-[15px] text-gray-700 marker:text-blue-500">
                {group.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <a
                  href={toTelHref(group.helpline)}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call {group.helpline}
                </a>
                <a
                  href={group.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                >
                  Official website
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </StaggerItem>
  );
}

export default function SafetyHubPage() {
  const [showDialog, setShowDialog] = useState(false);
  const [openKey, setOpenKey] = useState(null);
  const closeDialog = useCallback(() => setShowDialog(false), []);

  return (
    <>
      <PageHeader
        eyebrow="Safety Hub"
        title="Stay safe, get help fast"
        icon={LifeBuoy}
        description="Practical safety tips and official helplines for women, children, seniors and every community."
      >
        <motion.button
          type="button"
          onClick={() => setShowDialog(true)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="relative inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white shadow-md transition-colors hover:bg-red-700"
        >
          <span className="absolute inset-0 animate-ping rounded-xl bg-red-400 opacity-20" aria-hidden="true" />
          <Phone className="relative h-5 w-5" aria-hidden="true" />
          <span className="relative">Emergency contacts</span>
        </motion.button>
      </PageHeader>

      <section className="px-5 py-12 md:px-[60px] md:py-16">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-10 lg:grid-cols-12">
          <Reveal className="flex flex-col gap-5 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <h2 className="m-0 text-2xl font-bold text-gray-800">Quick tips for everyone</h2>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {QUICK_TIPS.map((tip, i) => (
                <li key={tip} className="flex gap-3 rounded-xl bg-gray-100 p-4 text-gray-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
            <div className="rounded-xl bg-blue-600 p-5 text-white">
              <p className="m-0 text-sm font-medium opacity-90">In immediate danger?</p>
              <a href="tel:112" className="mt-1 block text-3xl font-extrabold tracking-tight hover:underline">
                Call 112
              </a>
            </div>
          </Reveal>

          <Stagger className="flex flex-col gap-4 lg:col-span-8">
            {SAFETY_GROUPS.map((group) => (
              <SafetyCard
                key={group.key}
                group={group}
                isOpen={openKey === group.key}
                onToggle={() => setOpenKey((k) => (k === group.key ? null : group.key))}
              />
            ))}
          </Stagger>
        </div>
      </section>

      <AnimatePresence>{showDialog && <EmergencyDialog onClose={closeDialog} />}</AnimatePresence>
    </>
  );
}
