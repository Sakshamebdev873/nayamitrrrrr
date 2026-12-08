import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileSearch, FileText, UploadCloud, XCircle } from 'lucide-react';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { Markdown } from '@/components/ui/Markdown';
import { PageHeader } from '@/components/ui/PageHeader';
import { EASE } from '@/constants/motion';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const PANEL_TRANSITION = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
};

export default function DocumentSimplifierPage() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  // 'idle' -> 'loading' -> 'success' | 'error'
  const [status, setStatus] = useState('idle');

  const showError = (message) => {
    setError(message);
    setStatus('error');
  };

  const analyzeDocument = useCallback(async (selected) => {
    if (!selected) return;
    setFile(selected);
    if (selected.type !== 'application/pdf') return showError('Please upload a PDF file.');
    if (selected.size > MAX_FILE_SIZE_BYTES) return showError('That file is larger than 10 MB. Please upload a smaller PDF.');

    setError('');
    setSummary('');
    setStatus('loading');

    const formData = new FormData();
    formData.append('pdf', selected);
    try {
      const res = await apiClient.post('/analyze', formData);
      if (!res.data?.summary) throw new Error('The summary came back empty.');
      setSummary(res.data.summary);
      setStatus('success');
    } catch (err) {
      showError(getErrorMessage(err, err.message || 'Failed to summarize the PDF. Please try again.'));
    }
  }, []);

  const handleReset = () => {
    setFile(null);
    setSummary('');
    setError('');
    setStatus('idle');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    analyzeDocument(e.dataTransfer.files[0]);
  };

  return (
    <>
      <PageHeader
        eyebrow="Document Analyst"
        title="Understand any legal PDF"
        icon={FileSearch}
        width="max-w-3xl"
        description="Upload a notice, agreement or judgment and get a plain-language summary."
      />
      <section className="px-5 py-10 md:px-[60px] md:py-14">
        <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100 md:p-8">
          <AnimatePresence mode="wait">
            {status === 'idle' && (
              <motion.div key="idle" {...PANEL_TRANSITION}>
                <label
                  htmlFor="file-upload"
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed p-10 text-center transition-all duration-300 focus-within:border-blue-500 ${
                    isDragging ? 'scale-[1.02] border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/50'
                  }`}
                >
                  <motion.span animate={isDragging ? { y: -6 } : { y: 0 }} transition={{ type: 'spring', stiffness: 300 }}>
                    <UploadCloud className={`h-12 w-12 transition-colors ${isDragging ? 'text-blue-600' : 'text-gray-400'}`} />
                  </motion.span>
                  <span className="mt-4 text-lg font-semibold text-gray-800">
                    {isDragging ? 'Drop your PDF here' : 'Drag & drop or click to upload'}
                  </span>
                  <span className="mt-1 text-sm text-gray-500">PDF only, max 10 MB</span>
                  <input
                    id="file-upload"
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => analyzeDocument(e.target.files[0])}
                    className="sr-only"
                  />
                </label>
              </motion.div>
            )}

            {status === 'loading' && (
              <motion.div key="loading" {...PANEL_TRANSITION} className="py-6 text-center" role="status" aria-live="polite">
                <motion.span
                  className="inline-flex"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <FileText className="h-12 w-12 text-blue-500" aria-hidden="true" />
                </motion.span>
                <p className="m-0 mt-4 font-semibold text-gray-800">Analyzing document</p>
                <p className="m-0 mt-1 truncate text-sm text-gray-500">{file?.name}</p>
                {/* Indeterminate bar: the request has no progress events, so don't fake a percentage. */}
                <div className="relative mt-8 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                  <motion.div
                    className="absolute inset-y-0 w-1/3 rounded-full bg-blue-500"
                    animate={{ x: ['-100%', '300%'] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
                <p className="m-0 mt-3 text-xs text-gray-400">This may take a moment…</p>
              </motion.div>
            )}

            {status === 'success' && (
              <motion.div key="result" {...PANEL_TRANSITION}>
                <div className="mb-5 flex items-center justify-between gap-4 border-b border-gray-200 pb-4">
                  <div className="min-w-0">
                    <h2 className="m-0 text-xl font-bold text-gray-800">Summary</h2>
                    <p className="m-0 truncate text-sm text-gray-500">{file?.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                  >
                    Upload another
                  </button>
                </div>
                <div className="max-h-[60vh] overflow-y-auto pr-2">
                  <Markdown>{summary}</Markdown>
                </div>
              </motion.div>
            )}

            {status === 'error' && (
              <motion.div key="error" {...PANEL_TRANSITION} className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <XCircle className="mx-auto h-10 w-10 text-red-500" aria-hidden="true" />
                <p className="m-0 mt-3 font-semibold text-red-800">We couldn&apos;t analyze that file</p>
                <p role="alert" className="m-0 mt-1 text-sm text-red-600">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-4 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-600"
                >
                  Try again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
