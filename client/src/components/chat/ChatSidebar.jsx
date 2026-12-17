import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LoaderCircle, LogOut, MessageSquare, Plus } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { EASE } from '@/constants/motion';
import logoScalesGold from '@/assets/images/brand/logo-scales-gold.png';
import iconHistory from '@/assets/images/icons/icon-history.png';
import iconDocument from '@/assets/images/icons/icon-document.png';
import iconBrain from '@/assets/images/icons/icon-brain.png';
import iconShield from '@/assets/images/icons/icon-shield.png';
import iconLawBook from '@/assets/images/icons/icon-law-book.png';
import iconClipboard from '@/assets/images/icons/icon-clipboard.png';
import iconAnalytics from '@/assets/images/icons/icon-analytics.png';
import iconCaseFile from '@/assets/images/icons/icon-case-file.png';

/** The other Nyay Mitra tools, reachable from the chat. User-scoped links need the user's id. */
const getToolLinks = (userId) => [
  { icon: iconDocument, label: 'Document Simplifier', to: ROUTES.documentSimplifier },
  { icon: iconDocument, label: 'Draft FIR / RTI', to: ROUTES.legalDrafts },
  { icon: iconClipboard, label: 'Legal Deadlines', to: ROUTES.legalDeadlines },
  { icon: iconCaseFile, label: 'Free Legal Aid', to: ROUTES.freeLegalAid },
  { icon: iconLawBook, label: 'Old and New Laws', to: ROUTES.oldNewLaws },
  { icon: iconCaseFile, label: 'Case Helper', to: ROUTES.caseHelper(userId) },
  { icon: iconHistory, label: 'Case History', to: ROUTES.caseHistory(userId) },
  { icon: iconBrain, label: 'Constitution', to: ROUTES.constitution },
  { icon: iconLawBook, label: 'State Wise Laws', to: ROUTES.stateLaws },
  { icon: iconShield, label: 'Cyber Section', to: ROUTES.cyberSafety },
  { icon: iconAnalytics, label: 'Case Analysis', to: ROUTES.caseAnalytics },
  { icon: iconClipboard, label: 'Survey', to: ROUTES.survey },
];

const DAY_MS = 24 * 60 * 60 * 1000;

/** Groups chats by when they were last active: Today, Yesterday, Previous 7 days, Older. */
function groupSessionsByDate(sessions) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const today = startOfToday.getTime();

  const groups = [
    { label: 'Today', from: today, items: [] },
    { label: 'Yesterday', from: today - DAY_MS, items: [] },
    { label: 'Previous 7 days', from: today - 7 * DAY_MS, items: [] },
    { label: 'Older', from: -Infinity, items: [] },
  ];
  for (const session of sessions) {
    const time = new Date(session.updatedAt ?? session.createdAt ?? 0).getTime();
    groups.find((group) => time >= group.from).items.push(session);
  }
  return groups.filter((group) => group.items.length > 0);
}

/**
 * Chat page sidebar: start a new chat, switch between earlier chats, open the
 * other tools, and log out.
 */
export function ChatSidebar({
  userId,
  userName,
  sessions,
  currentSessionId,
  switchingId,
  onNewChat,
  onSelectSession,
  onLogout,
  onNavigate,
}) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const groups = groupSessionsByDate(sessions);

  return (
    <div className="flex h-full flex-col bg-blue-700 text-white">
      <div className="flex h-[72px] shrink-0 items-center px-5">
        <Link to={ROUTES.home} onClick={onNavigate} className="flex items-center gap-3">
          <img src={logoScalesGold} alt="" className="h-6 w-[30px]" />
          <span className="text-lg font-bold">Nyay Mitra</span>
        </Link>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition-colors hover:bg-blue-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New chat
        </button>
      </div>

      <nav aria-label="Your chats" className="mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-3">
        {groups.length === 0 ? (
          <p className="m-0 px-3 py-2 text-sm leading-relaxed text-white/70">
            Your chats will be listed here after you ask your first question.
          </p>
        ) : (
          groups.map((group) => (
            <section key={group.label} className="mb-3 flex flex-col gap-0.5" aria-label={group.label}>
              <h2 className="m-0 px-3 pt-1 pb-1.5 text-xs font-semibold text-white/60">{group.label}</h2>
              {group.items.map((session) => {
                const isCurrent = session.sessionId === currentSessionId;
                const isSwitching = session.sessionId === switchingId;
                return (
                  <button
                    key={session.sessionId}
                    type="button"
                    onClick={() => onSelectSession(session.sessionId)}
                    disabled={isCurrent || Boolean(switchingId)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors disabled:cursor-default ${
                      isCurrent ? 'bg-white/20 font-semibold text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {isSwitching ? (
                      <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-label="Opening" />
                    ) : (
                      <MessageSquare className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                    )}
                    <span className="truncate">{session.title || 'Untitled chat'}</span>
                  </button>
                );
              })}
            </section>
          ))
        )}
        <Link
          to={ROUTES.chatHistory(userId)}
          onClick={onNavigate}
          className="mt-auto rounded-lg px-3 py-2 text-sm text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline"
        >
          Manage all chats
        </Link>
      </nav>

      <div className="shrink-0 border-t border-white/15 px-3 py-3">
        <button
          type="button"
          onClick={() => setToolsOpen((open) => !open)}
          aria-expanded={toolsOpen}
          aria-controls="chat-sidebar-tools"
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10"
        >
          Tools
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${toolsOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        <AnimatePresence initial={false}>
          {toolsOpen && (
            <motion.ul
              id="chat-sidebar-tools"
              className="m-0 grid list-none grid-cols-1 gap-0.5 overflow-hidden p-0"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              {getToolLinks(userId).map(({ icon, label, to }) => (
                <li key={label}>
                  <NavLink
                    to={to}
                    onClick={onNavigate}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <img src={icon} alt="" className="h-4 w-[18px]" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="flex shrink-0 items-center gap-3 border-t border-white/15 px-5 py-4">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-bold"
          aria-hidden="true"
        >
          {(userName || '?').charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{userName || 'Your account'}</span>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
