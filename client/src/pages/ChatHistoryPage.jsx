import { useEffect, useState } from 'react';
import { redirect, useLoaderData, useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, ChevronRight, History as HistoryIcon, MessageSquare, RotateCw, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ROUTES } from '@/constants/routes';
import { Markdown } from '@/components/ui/Markdown';
import { PageHeader } from '@/components/ui/PageHeader';
import { EASE } from '@/constants/motion';

export const loader = async ({ params }) => {
  try {
    const { data } = await apiClient.get(`/history/${params.userId}`);
    return data;
  } catch {
    return redirect(ROUTES.login);
  }
};

export default function ChatHistoryPage() {
  const initialData = useLoaderData();
  const { userId } = useParams();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState(initialData?.otherSessions ?? []);
  const [selectedId, setSelectedId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    setSessions(initialData?.otherSessions ?? []);
  }, [initialData]);

  const selected = sessions.find((s) => s.sessionId === selectedId);

  const handleDelete = async (sessionId) => {
    if (!window.confirm('Delete this chat? This cannot be undone.')) return;
    setBusyId(sessionId);
    const previous = sessions;
    setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
    if (selectedId === sessionId) setSelectedId(null);
    try {
      const { data } = await apiClient.post(`/delete/${userId}`, { sessionId });
      if (!data.success) throw new Error(data.message || 'Deletion failed');
      toast.success('Chat deleted');
    } catch (error) {
      setSessions(previous);
      toast.error(getErrorMessage(error, error.message || 'Failed to delete chat'));
    } finally {
      setBusyId(null);
    }
  };

  const handleContinue = async (sessionId) => {
    setBusyId(sessionId);
    try {
      const { data } = await apiClient.post('/change', { sessionId });
      if (!data.msg) throw new Error('Failed to continue chat');
      toast.success('Chat resumed');
      navigate(ROUTES.chat(userId));
    } catch (error) {
      toast.error(getErrorMessage(error, error.message));
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Your conversations"
        title="Chat history"
        icon={HistoryIcon}
        description="Revisit earlier answers or pick up a conversation where you left off."
      />
      <section className="px-5 py-10 md:px-[60px]">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
          {/* Session list */}
          <div className="flex flex-col gap-2 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            {sessions.length === 0 ? (
              <div className="rounded-2xl bg-gray-100 px-6 py-10 text-center text-gray-600">
                <p className="m-0 font-medium">No chat history yet</p>
                <p className="m-0 mt-1 text-sm">Your previous conversations will appear here.</p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {sessions.map((session, i) => {
                  const isSelected = session.sessionId === selectedId;
                  const isBusy = busyId === session.sessionId;
                  return (
                    <motion.div
                      key={session.sessionId}
                      layout
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i * 0.04, 0.4) } }}
                      exit={{ opacity: 0, x: -12, height: 0 }}
                      className={`flex items-center gap-1 rounded-xl border-2 bg-white pr-2 transition-colors ${
                        isSelected ? 'border-blue-500' : 'border-transparent hover:border-blue-200'
                      } ${isBusy ? 'opacity-60' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(session.sessionId)}
                        aria-pressed={isSelected}
                        className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-semibold text-gray-800">
                            {session.title || 'Untitled chat'}
                          </span>
                          {session.createdAt && (
                            <span className="text-xs text-gray-500">
                              {new Date(session.createdAt).toLocaleDateString()}
                            </span>
                          )}
                        </span>
                      </button>
                      {isBusy ? (
                        <RotateCw className="h-4 w-4 animate-spin text-blue-500" aria-label="Working" />
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleContinue(session.sessionId)}
                            aria-label={`Continue "${session.title || 'Untitled chat'}"`}
                            title="Continue chat"
                            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-green-50 hover:text-green-600"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(session.sessionId)}
                            aria-label={`Delete "${session.title || 'Untitled chat'}"`}
                            title="Delete chat"
                            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {/* Conversation viewer */}
          <div className="min-h-[50vh] rounded-2xl bg-white p-5 shadow-[0_4px_12px_rgba(0,0,0,0.08)] ring-1 ring-gray-100 md:p-8">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected.sessionId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="flex flex-col gap-6"
                >
                  <div className="flex flex-col gap-3 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="m-0 text-xl font-bold text-gray-800">{selected.title || 'Chat details'}</h2>
                      {selected.createdAt && (
                        <p className="m-0 mt-1 text-sm text-gray-500">{new Date(selected.createdAt).toLocaleString()}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleContinue(selected.sessionId)}
                      disabled={busyId === selected.sessionId}
                      className="inline-flex items-center gap-2 self-start rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-70"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      Continue chat
                    </button>
                  </div>

                  {selected.messages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    return (
                      <motion.div
                        key={msg._id ?? idx}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.04, 0.5) }}
                        className="flex items-start gap-3"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                            isUser ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="m-0 mb-1 text-sm font-semibold text-gray-800">{isUser ? 'You' : 'Nyay Mitra'}</p>
                          {isUser ? (
                            <p className="m-0 text-[15px] whitespace-pre-wrap text-gray-700">{msg.prompt}</p>
                          ) : (
                            <Markdown>{msg.response}</Markdown>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[40vh] flex-col items-center justify-center gap-2 text-center text-gray-500"
                >
                  <Bot className="mb-2 h-12 w-12 text-gray-300" aria-hidden="true" />
                  <p className="m-0 text-lg font-medium">Select a chat to view it</p>
                  <p className="m-0 text-sm">or start a new conversation from the assistant.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}
