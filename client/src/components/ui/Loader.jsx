export function Loader({ fullScreen = false, label = 'Loading' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full items-center justify-center ${fullScreen ? 'min-h-screen' : 'min-h-[40vh]'}`}
    >
      <div className="loader" aria-hidden="true" />
      <span className="sr-only">{label}…</span>
    </div>
  );
}
