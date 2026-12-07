import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ExternalLink, Info, PlayCircle, Wrench } from 'lucide-react';
import { Stagger, StaggerItem } from '@/components/ui/Reveal';

const RESOURCES = [
  {
    name: 'Email Header Analyzer',
    description: 'Detect phishing and spoofing by examining the email routing path and authentication results.',
    link: 'https://mxtoolbox.com/EmailHeaders.aspx',
    tutorial:
      'Copy the email header and paste it into the tool. Check the "Received" lines and look for SPF/DKIM alignment to verify the sender.',
    tip: 'Use this before clicking suspicious links in emails.',
  },
  {
    name: 'VirusTotal: Link & File Scanner',
    description: 'Scan links and files with dozens of antivirus engines to detect malware and phishing.',
    link: 'https://www.virustotal.com/',
    tutorial: 'Paste a URL or upload a file and see which engines flag it. Any red or yellow flags need caution.',
    tip: 'Always scan downloads from unknown sources.',
  },
  {
    name: 'TryHackMe: Security Training',
    description: 'Hundreds of hands-on labs and learning paths, from complete beginner to advanced.',
    link: 'https://tryhackme.com/',
    tutorial: 'Pick a beginner path and complete short, guided rooms. Points and streaks keep you practising.',
    tip: 'A few minutes a week keeps you current on new threats.',
  },
  {
    name: 'Have I Been Pwned',
    description: 'Check whether your email or phone number has appeared in a known data breach.',
    link: 'https://haveibeenpwned.com/',
    tutorial: 'Enter your email. Review any breaches, then change those passwords and turn on 2FA.',
    tip: 'Subscribe to alerts for future breaches involving your email.',
  },
];

export function CyberTools() {
  // Previously crashed the whole Cyber page: `motion` was used here without being imported.
  const [openName, setOpenName] = useState(null);

  return (
    <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {RESOURCES.map((tool) => {
        const isOpen = openName === tool.name;
        return (
          <StaggerItem
            key={tool.name}
            className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(30,64,175,0.12)]"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="m-0 text-lg font-bold text-gray-800">{tool.name}</h3>
                <p className="m-0 text-sm text-gray-600">{tool.description}</p>
              </div>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-3">
              <a
                href={tool.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Visit tool
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setOpenName(isOpen ? null : tool.name)}
                aria-expanded={isOpen}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
              >
                How to use
                <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl bg-blue-50 p-4 text-sm text-gray-700">
                    <p className="m-0 mb-1.5 flex items-center gap-2 font-semibold text-gray-800">
                      <PlayCircle className="h-4 w-4 text-blue-600" aria-hidden="true" />
                      How to use
                    </p>
                    <p className="m-0">{tool.tutorial}</p>
                    <p className="m-0 mt-3 flex items-center gap-2 text-blue-700">
                      <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <em>{tool.tip}</em>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
