import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { EASE } from '@/constants/motion';
import { Markdown } from '@/components/ui/Markdown';
import logoScalesBlue from '@/assets/images/brand/logo-scales-blue.png';

function AssistantAvatar() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100" aria-hidden="true">
      <img src={logoScalesBlue} alt="" className="h-4 w-5" />
    </span>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy. Select the text and copy it instead.');
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-200/70 hover:text-gray-700"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy answer'}
    </button>
  );
}

/** One message: the user's question as a bubble, Nyay Mitra's answer as a full-width reading column. */
export function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <motion.div
        className="flex justify-end"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE }}
      >
        <p className="m-0 max-w-[85%] rounded-2xl rounded-br-md bg-blue-600 px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-white shadow-sm md:max-w-[75%]">
          {message.prompt}
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="group flex gap-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      <AssistantAvatar />
      <div className="min-w-0 flex-1 pt-1">
        <Markdown className="leading-relaxed">{message.response}</Markdown>
        {message.response && (
          <div className="mt-2 -ml-2 opacity-100 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
            <CopyButton text={message.response} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** Shown in the answer's place while Nyay Mitra is writing it. */
export function TypingIndicator() {
  return (
    <motion.div
      className="flex gap-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
    >
      <AssistantAvatar />
      <div className="flex h-8 items-center gap-1.5" role="status" aria-label="Nyay Mitra is writing an answer">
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
