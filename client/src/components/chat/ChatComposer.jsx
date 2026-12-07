import { forwardRef, useLayoutEffect, useRef } from 'react';
import { Mic, MicOff, SendHorizontal } from 'lucide-react';

const MAX_HEIGHT_PX = 200;

/**
 * Message box: grows with its text, sends on Enter (Shift+Enter adds a line),
 * and carries the voice-input button.
 */
export const ChatComposer = forwardRef(function ChatComposer(
  { value, onChange, onSubmit, isThinking, speech, autoFocus = false },
  forwardedRef,
) {
  const localRef = useRef(null);
  const setRefs = (node) => {
    localRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  // Fit the textarea to its content, up to MAX_HEIGHT_PX, then scroll.
  useLayoutEffect(() => {
    const textarea = localRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_HEIGHT_PX)}px`;
  }, [value]);

  const canSend = !isThinking && value.trim().length > 0;

  const handleKeyDown = (event) => {
    // isComposing: don't send while an IME (e.g. Hindi transliteration) is mid-word.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (canSend) onSubmit();
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSubmit();
      }}
      className="rounded-2xl border border-gray-300 bg-white shadow-sm transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30"
    >
      <label htmlFor="chat-input" className="sr-only">
        Your question
      </label>
      <textarea
        id="chat-input"
        ref={setRefs}
        rows={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        autoFocus={autoFocus}
        placeholder={isThinking ? 'Nyay Mitra is writing an answer…' : 'Describe your situation or ask a legal question'}
        className="block max-h-[200px] w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-[15px] leading-relaxed text-gray-800 outline-none placeholder:text-gray-400"
      />
      <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5">
        <button
          type="button"
          onClick={speech.toggle}
          aria-pressed={speech.isRecording}
          aria-label={speech.isRecording ? 'Stop voice input' : 'Speak your question'}
          title={speech.isRecording ? 'Stop voice input' : 'Speak your question'}
          className={`relative flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium transition-colors ${
            speech.isRecording ? 'bg-red-100 text-red-600' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
          }`}
        >
          {speech.isRecording ? (
            <>
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inset-0 animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative h-2 w-2 rounded-full bg-red-500" />
              </span>
              <MicOff className="h-4 w-4" aria-hidden="true" />
              <span>Listening</span>
            </>
          ) : (
            <Mic className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-gray-400 sm:inline">Shift + Enter for a new line</span>
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send"
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            <SendHorizontal className="h-4 w-4" aria-hidden="true" />
            Send
          </button>
        </div>
      </div>
    </form>
  );
});
