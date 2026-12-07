import { useCallback, useEffect, useRef, useState } from 'react';
import { redirect, useLoaderData, useLocation, useNavigate, useNavigation, useParams, useSubmit } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Menu, Mic, MicOff, Scale, SendHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { ROUTES } from '@/constants/routes';
import { EASE } from '@/constants/motion';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { Markdown } from '@/components/ui/Markdown';
import logoScalesBlue from '@/assets/images/brand/logo-scales-blue.png';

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
    const { data } = await apiClient.get(`/history/${params.userId}`);
    return { currentSession: data?.currentSession ?? null };
  } catch {
    // Unauthorized or unknown user.
    return redirect(ROUTES.login);
  }
};

const SUGGESTIONS = ['How do I file an RTI?', 'Draft an FIR for a stolen phone', 'What are my rights as a tenant?'];

function TypingIndicator() {
  return (
    <motion.div className="flex justify-start" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div
        className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-blue-100 px-4 py-3.5"
        role="status"
        aria-label="Nyay Mitra is typing"
      >
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-2 w-2 animate-typing rounded-full bg-blue-600"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  const { currentSession } = useLoaderData();
  const { userId } = useParams();
  const navigation = useNavigation();
  const submit = useSubmit();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const handledPromptRef = useRef(false);

  const [messages, setMessages] = useState(() => currentSession?.messages ?? []);
  const [draft, setDraft] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const speech = useSpeechRecognition({
    onTranscript: setDraft,
    continuous: true,
    onUnsupported: () => toast.error('Voice input is not supported in this browser.'),
    onError: (error) => toast.error(`Voice input error: ${error}`),
  });

  // A submission is in flight for both the action ("submitting") and the reload after it ("loading").
  const isThinking = navigation.state !== 'idle' && navigation.formMethod != null;

  useEffect(() => {
    setMessages(currentSession?.messages ?? []);
  }, [currentSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isThinking]);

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

  const handleSubmit = (event) => {
    event.preventDefault();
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
    try {
      await apiClient.get(`/new/${userId}`);
      const { data } = await apiClient.get(`/history/${userId}`);
      setMessages(data?.currentSession?.messages ?? []);
      setDrawerOpen(false);
      toast.success('New chat started');
      inputRef.current?.focus();
    } catch {
      toast.error('Failed to start a new chat');
    }
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-gray-100">
      {/* Desktop sidebar */}
      <aside className="hidden w-[272px] shrink-0 md:block">
        <ChatSidebar userId={userId} onNewChat={handleNewChat} />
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
              className="fixed inset-y-0 left-0 z-50 w-[280px] shadow-2xl md:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <ChatSidebar userId={userId} onNewChat={handleNewChat} onNavigate={() => setDrawerOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
              <img src={logoScalesBlue} alt="" className="h-6 w-[30px]" />
            </span>
            <div className="flex flex-col">
              <h1 className="m-0 text-lg font-bold text-gray-800">Legal Assistant</h1>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" aria-hidden="true" />
                {isThinking ? 'Thinking…' : 'Online'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8" aria-live="polite">
          <div className="mx-auto flex max-w-4xl flex-col gap-4">
            {messages.length === 0 && !isThinking ? (
              <motion.div
                className="flex min-h-[55vh] flex-col items-center justify-center gap-4 text-center"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <motion.span
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Scale className="h-8 w-8" aria-hidden="true" />
                </motion.span>
                <h2 className="m-0 text-xl font-bold text-gray-800">How can I help you with the law today?</h2>
                <p className="m-0 max-w-md text-sm text-gray-500">
                  Ask about RTI drafting, FIR generation, or your rights in any situation.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => sendPrompt(suggestion)}
                      className="rounded-full border border-blue-200 bg-white px-3.5 py-2 text-sm font-medium text-blue-700 transition-all hover:-translate-y-0.5 hover:bg-blue-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              messages.map((msg, index) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg._id ?? index}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <div
                      className={`max-w-[88%] px-4 py-3 shadow-sm md:max-w-[75%] ${
                        isUser
                          ? 'rounded-2xl rounded-br-md bg-blue-600 text-white'
                          : 'rounded-2xl rounded-bl-md border border-gray-200 bg-white'
                      }`}
                    >
                      {isUser ? (
                        <p className="m-0 text-[15px] whitespace-pre-wrap">{msg.prompt}</p>
                      ) : (
                        <Markdown>{msg.response}</Markdown>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
            <AnimatePresence>{isThinking && <TypingIndicator />}</AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="shrink-0 border-t border-gray-200 bg-white p-3 md:p-4">
          <form onSubmit={handleSubmit} className="mx-auto flex max-w-4xl items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={speech.toggle}
              aria-pressed={speech.isRecording}
              aria-label={speech.isRecording ? 'Stop voice input' : 'Start voice input'}
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                speech.isRecording ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {speech.isRecording && (
                <span className="absolute inset-0 animate-ping rounded-xl bg-red-300 opacity-40" aria-hidden="true" />
              )}
              {speech.isRecording ? <MicOff className="relative h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
            <label htmlFor="chat-input" className="sr-only">
              Your question
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={isThinking ? 'Nyay Mitra is thinking…' : 'Ask anything…'}
              autoComplete="off"
              className="h-11 min-w-0 flex-1 rounded-xl border border-gray-300 px-4 text-[15px] shadow-sm transition-colors outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
            <motion.button
              type="submit"
              disabled={isThinking || !draft.trim()}
              whileTap={{ scale: 0.95 }}
              aria-label="Send"
              className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300 md:px-5"
            >
              <SendHorizontal className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
}
