import { useState } from 'react';
import { Form, Link, useActionData, useLocation, useNavigation, useParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, FileSearch, FileText, ListChecks, RotateCw } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { CASE_STAGES, CASE_TYPES, JURISDICTIONS, USER_ROLES } from '@/data/caseOptions';
import { ROUTES } from '@/constants/routes';
import { Field } from '@/components/ui/Field';
import { Markdown } from '@/components/ui/Markdown';
import { PageHeader } from '@/components/ui/PageHeader';
import { EASE } from '@/constants/motion';

export const action = async ({ request }) => {
  const data = Object.fromEntries(await request.formData());
  try {
    const res = await apiClient.post('/caseHelper', data);
    toast.success('Your case guide is ready');
    return { guide: res.data };
  } catch (error) {
    // Previously the raw error object was returned, which the page treated as a
    // successful result and rendered an empty guide.
    return { error: getErrorMessage(error, 'Could not generate the case guide. Please try again.') };
  }
};

const TABS = [
  { id: 'procedure', label: 'Procedure', heading: 'Legal procedure roadmap', icon: FileText },
  { id: 'nextMoves', label: 'Next steps', heading: 'Recommended next steps', icon: ListChecks },
  { id: 'assistingDocuments', label: 'Documents', heading: 'Key supporting documents', icon: FileSearch },
];

const EMPTY_FORM = { caseType: '', caseStage: '', jurisdiction: '', userRole: '', caseFacts: '' };

function Options({ options, placeholder }) {
  return (
    <>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </>
  );
}

function GuideView({ guide, onReset }) {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const tab = TABS.find((t) => t.id === activeTab);

  return (
    <motion.div
      key="results"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(30,64,175,0.12)] ring-1 ring-gray-100"
    >
      <div role="tablist" aria-label="Case guide sections" className="flex overflow-x-auto border-b border-gray-200">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = id === activeTab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`relative flex shrink-0 items-center gap-2 px-5 py-4 font-medium transition-colors md:px-7 ${
                isActive ? 'text-blue-700' : 'text-gray-500 hover:text-blue-700'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
              {isActive && (
                <motion.span layoutId="case-tab-underline" className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600" />
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-[360px] p-6 md:p-8" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <h2 className="m-0 mb-5 flex items-center gap-3 text-xl font-bold text-gray-800 md:text-2xl">
              <tab.icon className="h-6 w-6 text-blue-600" aria-hidden="true" />
              {tab.heading}
            </h2>
            <Markdown>{guide[activeTab]}</Markdown>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap justify-center gap-3 border-t border-gray-200 bg-gray-50 p-5">
        <motion.button
          type="button"
          onClick={onReset}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          Start a new case
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function CaseHelperPage() {
  const { userId } = useParams();
  const navigation = useNavigation();
  const actionData = useActionData();
  const { state } = useLocation();
  const fullCase = state?.fullCase;
  const isSubmitting = navigation.state === 'submitting';

  const [formData, setFormData] = useState(() =>
    fullCase ? Object.fromEntries(Object.keys(EMPTY_FORM).map((k) => [k, fullCase[k] ?? ''])) : EMPTY_FORM,
  );
  // Lets "Start a new case" go back to the form without a full page reload.
  const [dismissedGuide, setDismissedGuide] = useState(null);
  const guide = actionData?.guide && actionData.guide !== dismissedGuide ? actionData.guide : null;

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleResetCase = () => {
    setDismissedGuide(actionData?.guide ?? null);
    setFormData(EMPTY_FORM);
  };

  return (
    <>
      <PageHeader
        eyebrow="Case Helper"
        title={guide ? 'Your case guide' : fullCase ? 'Revise your case' : 'Tell us about your case'}
        icon={Briefcase}
        width="max-w-4xl"
        description="Get a step-by-step roadmap, your next moves and the documents you will need."
      >
        <Link
          to={ROUTES.caseHistory(userId)}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-medium text-blue-700 shadow-sm transition-colors hover:bg-blue-50"
        >
          View case history
        </Link>
      </PageHeader>

      <section className="px-5 py-10 md:px-[60px] md:py-14">
        <div className="mx-auto w-full max-w-4xl">
          <AnimatePresence mode="wait">
            {guide ? (
              <GuideView key="guide" guide={guide} onReset={handleResetCase} />
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.12)] ring-1 ring-gray-100 md:p-8"
              >
                <Form method="post" className="flex flex-col gap-5">
                  <input type="hidden" name="userId" value={userId} />
                  {state?.caseId && <input type="hidden" name="caseId" value={state.caseId} />}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field as="select" label="Case type" name="caseType" value={formData.caseType} onChange={handleChange} required>
                      <Options options={CASE_TYPES} placeholder="Select a case type" />
                    </Field>
                    <Field as="select" label="Case stage" name="caseStage" value={formData.caseStage} onChange={handleChange} required>
                      <Options options={CASE_STAGES} placeholder="Select a case stage" />
                    </Field>
                    <Field
                      as="select"
                      label="Jurisdiction"
                      name="jurisdiction"
                      value={formData.jurisdiction}
                      onChange={handleChange}
                      required
                    >
                      <Options options={JURISDICTIONS} placeholder="Select a jurisdiction" />
                    </Field>
                    <Field as="select" label="Representation" name="userRole" value={formData.userRole} onChange={handleChange} required>
                      <Options options={USER_ROLES} placeholder="Select representation" />
                    </Field>
                  </div>

                  <Field
                    as="textarea"
                    label="Case description"
                    name="caseFacts"
                    rows={6}
                    value={formData.caseFacts}
                    onChange={handleChange}
                    placeholder="What happened, when, who is involved, and what you want to achieve."
                    required
                  />

                  {actionData?.error && (
                    <p role="alert" className="m-0 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
                      {actionData.error}
                    </p>
                  )}

                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileTap={{ scale: 0.98 }}
                    className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
                  >
                    {isSubmitting && <RotateCw className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {isSubmitting ? 'Generating your guide…' : 'Generate guide'}
                  </motion.button>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
