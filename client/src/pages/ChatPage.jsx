import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  redirect,
  useLoaderData,
  useLocation,
  useNavigate,
  useNavigation,
  useParams,
  useRevalidator,
  useSubmit,
} from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, SquarePen } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getSessionUser } from '@/api/auth';
import { ROUTES } from '@/constants/routes';
import { EASE } from '@/constants/motion';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { ChatEmptyState } from '@/components/chat/ChatEmptyState';
import { ChatMessage, TypingIndicator } from '@/components/chat/ChatMessage';

export const action = async ({ request, params }) => {
  const data = Object.fromEntries(await request.formData());
  try {
    const res = await apiClient.post(`/create/${params.userId}`, data);
    return res.data.msg;
  } catch (error) {
    toast.error(getErrorMessage(error, 'Could not get a response. Please try again.'));
    return { error: true };
  }
};

export const loader = async ({ params }) => {
  try {
    const [{ data }, user] = await Promise.all([apiClient.get(`/history/${params.userId}`), getSessionUser()]);
    return {
      currentSession: data?.currentSession ?? null,
      otherSessions: data?.otherSessions ?? [],
      userName: user?.name ?? '',
    };
  } catch {
    // Unauthorized or unknown user.
    return redirect(ROUTES.login);
  }
};

const lastActive = (session) => new Date(session.updatedAt ?? session.createdAt ?? 0).getTime();

const DISCLAIMER = 'Nyay Mitra explains the law in general terms. For advice on your own case, speak to a lawyer.';

export default function ChatPage() {
  const { currentSession, otherSessions, userName } = useLoaderData();
  const { userId } = useParams();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const submit = useSubmit();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const handledPromptRef = useRef(false);

  const [messages, setMessages] = useState(() => currentSession?.messages ?? []);
  const [draft, setDraft] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [switchingId, setSwitchingId] = useState(null);
  const speech = useSpeechRecognition({
    onTranscript: setDraft,
    continuous: true,
    onUnsupported: () => toast.error('Voice input is not supported in this browser.'),
    onError: (error) => toast.error(`Voice input error: ${error}`),
  });

  // A submission is in flight for both the action ("submitting") and the reload after it ("loading").
  const isThinking = navigation.state !== 'idle' && navigation.formMethod != null;
  const hasConversation = messages.length > 0 || isThinking;

  const sessions = useMemo(
    () => [currentSession, ...otherSessions].filter(Boolean).sort((a, b) => lastActive(b) - lastActive(a)),
    [currentSession, otherSessions],
  );

  useEffect(() => {
    setMessages(currentSession?.messages ?? []);
  }, [currentSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isThinking]);

  // The message box moves from the middle of the page to the bottom once a chat
  // starts; keep it focused for the follow-up (on devices with a keyboard).
  useEffect(() => {
    if (hasConversation && window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus();
  }, [hasConversation]);

  const sendPrompt = useCallback(
    (text) => {
      const prompt = text.trim();
      if (!prompt) return;
      setMessages((prev) => [...prev, { role: 'user', prompt }]);
      // replace: don't push a history entry per message, and drop any handed-over state.
      submit({ prompt }, { method: 'post', replace: true });
    },
    [submit],
  );

  // The home page hands over the visitor's question via navigation state.
  useEffect(() => {
    const prompt = location.state?.prompt;
    if (prompt && !handledPromptRef.current) {
      handledPromptRef.current = true;
      sendPrompt(prompt);
    }
  }, [location.state, sendPrompt]);

  const handleSend = () => {
    if (isThinking) return;
    speech.stop();
    sendPrompt(draft);
    setDraft('');
  };

  const handleLogout = async () => {
    try {
      await apiClient.post('/logout');
      toast.success('Logged out');
      navigate(ROUTES.home);
    } catch {
      toast.error('Logout failed.');
    }
  };

  const handleNewChat = async () => {
    setDrawerOpen(false);
    if (messages.length === 0 && !currentSession) {
      inputRef.current?.focus();
      return; // already on a fresh chat
    }
    try {
      await apiClient.get(`/new/${userId}`);
      setMessages([]);
      setDraft('');
      await revalidator.revalidate();
      inputRef.current?.focus();
    } catch {
      toast.error('Could not start a new chat. Please try again.');
    }
  };

  const handleSelectSession = async (sessionId) => {
    if (isThinking) {
      toast.info('Wait for the current answer to finish, then switch chats.');
      return;
    }
    setSwitchingId(sessionId);
    try {
      await apiClient.post('/change', { sessionId });
      await revalidator.revalidate();
      setDrawerOpen(false);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not open that chat. Please try again.'));
    } finally {
      setSwitchingId(null);
    }
  };

  const sidebarProps = {
    userId,
    userName,
    sessions,
    currentSessionId: currentSession?.sessionId,
    switchingId,
    onNewChat: handleNewChat,
    onSelectSession: handleSelectSession,
    onLogout: handleLogout,
  };

  const composer = (
    <ChatComposer
      ref={inputRef}
      value={draft}
      onChange={setDraft}
      onSubmit={handleSend}
      isThinking={isThinking}
      speech={speech}
    />
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-gray-100">
      {/* Desktop sidebar */}
      <aside className="hidden w-[280px] shrink-0 md:block">
        <ChatSidebar {...sidebarProps} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[288px] shadow-2xl md:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <ChatSidebar {...sidebarProps} onNavigate={() => setDrawerOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex min-w-0 flex-1 flex-col bg-white md:my-2 md:mr-2 md:rounded-2xl md:shadow-sm">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-gray-200 px-3 md:h-16 md:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="m-0 min-w-0 flex-1 truncate text-base font-semibold text-gray-800">
            {currentSession?.title || (hasConversation ? 'New chat' : 'Legal Assistant')}
          </h1>
          {isThinking && <span className="hidden text-xs font-medium text-blue-600 sm:inline">Writing an answer…</span>}
          <button
            type="button"
            onClick={handleNewChat}
            aria-label="New chat"
            title="New chat"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 md:hidden"
          >
            <SquarePen className="h-5 w-5" />
          </button>
        </header>

        {hasConversation ? (
          <>
            <div className="flex-1 overflow-y-auto" aria-live="polite">
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-4 py-8 md:px-6">
                {messages.map((message, index) => (
                  <ChatMessage key={message._id ?? index} message={message} />
                ))}
                <AnimatePresence>{isThinking && <TypingIndicator />}</AnimatePresence>
                <div ref={messagesEndRef} />
              </div>
            </div>
            <div className="shrink-0 px-3 pb-3 md:px-6 md:pb-4">
              <div className="mx-auto w-full max-w-3xl">
                {composer}
                <p className="m-0 mt-2 text-center text-xs text-gray-400">{DISCLAIMER}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <ChatEmptyState userName={userName} composer={composer} onPickQuestion={sendPrompt} />
            <p className="m-0 px-4 pb-4 text-center text-xs text-gray-400">{DISCLAIMER}</p>
          </div>
        )}
      </main>
    </div>
  );
}
