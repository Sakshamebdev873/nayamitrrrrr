import { useEffect, useMemo, useState } from 'react';
import { Link, redirect, useLoaderData, useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ChevronDown, FileText, Filter, FolderOpen, RotateCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { CASE_STAGES, optionLabel } from '@/data/caseOptions';
import { ROUTES } from '@/constants/routes';
import { INPUT_CLASS } from '@/components/ui/Field';
import { Markdown } from '@/components/ui/Markdown';
import { PageHeader } from '@/components/ui/PageHeader';

export const loader = async ({ params }) => {
  try {
    const res = await apiClient.get(`/caseHistory/${params.userId}`);
    return res.data;
  } catch {
    return redirect(ROUTES.login);
  }
};

const EMPTY_FILTERS = { caseType: '', caseStage: '', jurisdiction: '' };

const FILTERS = [
  { key: 'caseType', label: 'All case types' },
  { key: 'caseStage', label: 'All case stages', format: (v) => optionLabel(CASE_STAGES, v) },
  { key: 'jurisdiction', label: 'All jurisdictions' },
];

const SECTIONS = [
  { key: 'procedure', title: 'Procedure' },
  { key: 'nextMoves', title: 'Next moves' },
  { key: 'assistingDocuments', title: 'Supporting documents' },
];

function CaseCard({ item, isDeleting, onDelete, onRevise }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={`rounded-2xl bg-white p-5 shadow-[0_4px_12px_rgba(0,0,0,0.08)] ring-1 ring-gray-100 transition-shadow hover:shadow-[0_12px_24px_rgba(30,64,175,0.12)] md:p-6 ${
        isDeleting ? 'opacity-60' : ''
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="m-0 text-lg font-bold text-gray-800">{item.caseType || 'Case'}</h2>
            <p className="m-0 mt-0.5 text-sm text-gray-500">
              {[item.jurisdiction, optionLabel(CASE_STAGES, item.caseStage)].filter(Boolean).join(' · ')}
              {item.createdAt && ` · ${new Date(item.createdAt).toLocaleDateString()}`}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={onRevise}
            className="rounded-lg bg-blue-100 px-3.5 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-200"
          >
            Revise
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100 disabled:cursor-wait"
          >
            {isDeleting ? <RotateCw className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      {item.caseFacts && <p className="m-0 mt-4 text-[15px] leading-relaxed text-gray-700">{item.caseFacts}</p>}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
      >
        {open ? 'Hide guide' : 'Show guide'}
        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {SECTIONS.map((section) => (
                <div key={section.key} className="rounded-xl bg-gray-50 p-4">
                  <h3 className="m-0 mb-2 text-sm font-bold tracking-wide text-blue-700 uppercase">{section.title}</h3>
                  <Markdown className="text-sm">{item[section.key]}</Markdown>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export default function CaseHistoryPage() {
  const data = useLoaderData();
  const { userId } = useParams();
  const navigate = useNavigate();
  const [cases, setCases] = useState(data?.cases ?? []);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    setCases(data?.cases ?? []);
  }, [data]);

  // Filtering now runs on local state, so optimistic deletes show immediately.
  const filteredCases = useMemo(
    () => cases.filter((c) => Object.entries(filters).every(([key, value]) => !value || c[key] === value)),
    [cases, filters],
  );

  const uniqueValues = (field) => [...new Set(cases.map((c) => c[field]).filter(Boolean))];
  const hasFilters = Object.values(filters).some(Boolean);

  const handleDelete = async (caseId) => {
    if (deletingId || !window.confirm('Delete this case? This cannot be undone.')) return;
    setDeletingId(caseId);
    const previous = cases;
    try {
      const response = await apiClient.delete(`/deleteHistory/${userId}/${caseId}`);
      if (!response.data.success) throw new Error(response.data.message || 'Delete failed');
      setCases((prev) => prev.filter((c) => c._id !== caseId));
      toast.success('Case deleted');
    } catch (error) {
      setCases(previous);
      toast.error(getErrorMessage(error, error.message || 'Failed to delete case'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Case Helper"
        title="Case history"
        icon={FolderOpen}
        description="All the case guides you have generated, newest first."
      >
        <Link
          to={ROUTES.caseHelper(userId)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          New case
        </Link>
      </PageHeader>

      <section className="px-5 py-10 md:px-[60px]">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6">
          {cases.length > 0 && (
            <motion.div
              className="flex flex-col gap-4 rounded-2xl bg-gray-100 p-5 md:flex-row md:items-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="flex items-center gap-2 font-semibold text-gray-700">
                <Filter className="h-4 w-4" aria-hidden="true" />
                Filter
              </span>
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                {FILTERS.map(({ key, label, format }) => (
                  <select
                    key={key}
                    aria-label={label}
                    value={filters[key]}
                    onChange={(e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }))}
                    className={INPUT_CLASS}
                  >
                    <option value="">{label}</option>
                    {uniqueValues(key).map((value) => (
                      <option key={value} value={value}>
                        {format ? format(value) : value}
                      </option>
                    ))}
                  </select>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                disabled={!hasFilters}
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-blue-700 disabled:opacity-40"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                Reset
              </button>
            </motion.div>
          )}

          {filteredCases.length === 0 ? (
            <motion.div
              className="flex flex-col items-center gap-3 rounded-2xl bg-white p-10 text-center shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <AlertCircle className="h-12 w-12 text-gray-300" aria-hidden="true" />
              <h2 className="m-0 text-xl font-semibold text-gray-700">No cases found</h2>
              <p className="m-0 max-w-md text-gray-500">
                {cases.length === 0
                  ? "You haven't created any cases yet. Start your first one with Case Helper."
                  : 'No cases match these filters.'}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="mt-2 rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700"
                >
                  Show all cases
                </button>
              )}
            </motion.div>
          ) : (
            <div className="flex flex-col gap-5">
              <AnimatePresence initial={false}>
                {filteredCases.map((item) => (
                  <CaseCard
                    key={item._id}
                    item={item}
                    isDeleting={deletingId === item._id}
                    onDelete={() => handleDelete(item._id)}
                    onRevise={() => navigate(ROUTES.caseHelper(userId), { state: { caseId: item._id, fullCase: item } })}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
