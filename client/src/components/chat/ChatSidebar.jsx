import { Link, NavLink } from 'react-router';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import logoScalesGold from '@/assets/images/brand/logo-scales-gold.png';
import iconChatBubbles from '@/assets/images/icons/icon-chat-bubbles.png';
import iconHistory from '@/assets/images/icons/icon-history.png';
import iconDocument from '@/assets/images/icons/icon-document.png';
import iconBrain from '@/assets/images/icons/icon-brain.png';
import iconShield from '@/assets/images/icons/icon-shield.png';
import iconLawBook from '@/assets/images/icons/icon-law-book.png';
import iconClipboard from '@/assets/images/icons/icon-clipboard.png';
import iconAnalytics from '@/assets/images/icons/icon-analytics.png';
import iconCaseFile from '@/assets/images/icons/icon-case-file.png';

/** Sidebar links, grouped. User-scoped links need the current user's id. */
const getSidebarSections = (userId) => [
  {
    items: [
      { icon: iconChatBubbles, label: 'Legal Assistant', to: ROUTES.chat(userId) },
      { icon: iconHistory, label: 'Recent Chats', to: ROUTES.chatHistory(userId) },
      { icon: iconDocument, label: 'Document Simplifier', to: ROUTES.documentSimplifier },
      { icon: iconDocument, label: 'Draft FIR / RTI', to: ROUTES.legalDrafts },
      { icon: iconBrain, label: 'Constitution', to: ROUTES.constitution },
      { icon: iconShield, label: 'Cyber Section', to: ROUTES.cyberSafety },
    ],
  },
  {
    title: 'Resources',
    items: [
      { icon: iconLawBook, label: 'State Wise Laws', to: ROUTES.stateLaws },
      { icon: iconClipboard, label: 'Survey', to: ROUTES.survey },
      { icon: iconAnalytics, label: 'Case Analysis', to: ROUTES.caseAnalytics },
    ],
  },
  {
    title: 'Case',
    items: [
      { icon: iconCaseFile, label: 'Case Helper', to: ROUTES.caseHelper(userId) },
      { icon: iconHistory, label: 'Case History', to: ROUTES.caseHistory(userId) },
    ],
  },
];

const navLinkClass = ({ isActive }) =>
  `group flex items-center gap-3.5 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 ${
    isActive ? 'bg-white/20 font-semibold text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
  }`;

/** Chat page navigation: brand, "new chat" button and links to every tool. */
export function ChatSidebar({ userId, onNewChat, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-blue-700 text-white">
      <div className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-white/15 px-5">
        <Link to={ROUTES.home} className="flex items-center gap-3">
          <img src={logoScalesGold} alt="" className="h-6 w-[30px]" />
          <span className="text-lg font-bold">Nyay Mitra</span>
        </Link>
        <motion.button
          type="button"
          onClick={onNewChat}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Start a new chat"
          title="New chat"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25"
        >
          <Plus className="h-5 w-5" />
        </motion.button>
      </div>
      <nav aria-label="Assistant" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
        {getSidebarSections(userId).map((section, sectionIndex) => (
          <div key={section.title ?? sectionIndex} className="flex flex-col gap-0.5">
            {section.title && (
              <span className="mt-4 mb-1 px-3 text-xs font-semibold tracking-[0.12em] text-white/60 uppercase">
                {section.title}
              </span>
            )}
            {section.items.map(({ icon, label, to }) => (
              <NavLink key={label} to={to} end onClick={onNavigate} className={navLinkClass}>
                <img src={icon} alt="" className="h-4 w-[18px] transition-transform duration-200 group-hover:scale-110" />
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}
