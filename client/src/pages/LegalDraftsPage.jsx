import { useRef, useState } from 'react';
import { Form, useActionData, useNavigation } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, FileText, RotateCw } from 'lucide-react';
import jsPDF from 'jspdf';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { Field } from '@/components/ui/Field';
import { Markdown } from '@/components/ui/Markdown';
import { PageHeader } from '@/components/ui/PageHeader';
import { EASE } from '@/constants/motion';

export const action = async ({ request }) => {
  const data = Object.fromEntries(await request.formData());
  try {
    const res = await apiClient.post('/docs', data);
    return { draft: res.data.draft, type: data.type };
  } catch (error) {
    return { error: getErrorMessage(error, 'Document generation failed.') };
  }
};

// Required flags mirror the server's validation (natureOfOffense was optional
// here but required by the API, so the request always failed without it).
const FIR_FIELDS = [
  { name: 'description', label: 'Description of incident', as: 'textarea', required: true, wide: true },
  { name: 'policeStation', label: 'Police station', required: true },
  { name: 'natureOfOffense', label: 'Nature of offence', required: true },
  { name: 'name', label: 'Your name', required: true, autoComplete: 'name' },
  { name: 'contact', label: 'Contact number', type: 'tel', required: true, autoComplete: 'tel' },
  { name: 'address', label: 'Your address', as: 'textarea', required: true, wide: true },
  { name: 'occupation', label: 'Occupation' },
  { name: 'relationshipToComplainant', label: 'Relationship to accused' },
  { name: 'accusedName', label: "Accused person's name" },
  { name: 'accusedAddress', label: "Accused person's address", as: 'textarea', wide: true },
  { name: 'incidentDate', label: 'Incident date', type: 'date', required: true },
  { name: 'incidentTime', label: 'Incident time', type: 'time' },
  { name: 'incidentPlace', label: 'Place of incident', required: true, wide: true },
  { name: 'witnesses', label: 'Witnesses (if any)', as: 'textarea' },
  { name: 'evidence', label: 'Evidence (if any)', as: 'textarea' },
  { name: 'actionRequest', label: 'Action requested', as: 'textarea', wide: true },
];

const RTI_SECTIONS = [
  {
    legend: 'Applicant details',
    fields: [
      { name: 'fullName', label: 'Full name', required: true, autoComplete: 'name' },
      { name: 'fatherOrHusbandName', label: "Father's / husband's name" },
      { name: 'rtiAddress', label: 'Address', as: 'textarea', required: true, wide: true },
      { name: 'pinCode', label: 'PIN code', inputMode: 'numeric', required: true, autoComplete: 'postal-code' },
      { name: 'mobile', label: 'Mobile number', type: 'tel', required: true, autoComplete: 'tel' },
      { name: 'officePhone', label: 'Office phone', type: 'tel' },
      { name: 'residencePhone', label: 'Residence phone', type: 'tel' },
      { name: 'isBPL', label: 'Below Poverty Line?', as: 'select', options: ['', 'No', 'Yes'] },
    ],
  },
  {
    legend: 'Fee details',
    fields: [
      {
        name: 'paymentMode',
        label: 'Payment mode',
        as: 'select',
        options: ['', 'Demand Draft', "Banker's Cheque", 'Cash', 'Online Payment'],
        required: true,
      },
      { name: 'refNumber', label: 'Reference number', required: true },
      { name: 'paymentDate', label: 'Payment date', type: 'date', required: true },
      { name: 'issuingAuthority', label: 'Issuing authority', required: true },
      { name: 'amount', label: 'Amount (₹)', type: 'number', min: 0, required: true },
    ],
  },
  {
    legend: 'Information requested',
    fields: [
      { name: 'infoRequired', label: 'Information required', as: 'textarea', required: true, wide: true },
      { name: 'preferredFormat', label: 'Preferred format of information' },
      { name: 'place', label: 'Place', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
    ],
  },
];

function FieldGrid({ fields }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {fields.map(({ wide, options, ...field }) => (
        <Field key={field.name} {...field} className={wide ? 'sm:col-span-2' : ''}>
          {options?.map((opt) => (
            <option key={opt} value={opt}>
              {opt || 'Select…'}
            </option>
          ))}
        </Field>
      ))}
    </div>
  );
}

function Section({ legend, children }) {
  return (
    <fieldset className="m-0 flex flex-col gap-5 rounded-2xl border border-gray-200 bg-gray-50/60 p-5 md:p-6">
      <legend className="px-2 text-lg font-bold text-gray-800">{legend}</legend>
      {children}
    </fieldset>
  );
}

export default function LegalDraftsPage() {
  const [type, setType] = useState('');
  const result = useActionData();
  const navigation = useNavigation();
  const previewRef = useRef(null);
  const isSubmitting = navigation.state === 'submitting';

  const handleDownload = () => {
    if (!previewRef.current) return;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.html(previewRef.current, {
      callback: (pdf) => pdf.save(`${result?.type ?? 'legal'}_document.pdf`),
      x: 10,
      y: 10,
      width: 190,
      windowWidth: previewRef.current.scrollWidth,
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Legal Drafts"
        title="Create a legal document"
        icon={FileText}
        width="max-w-4xl"
        description="Draft an FIR or RTI application in English or Hindi. Fields marked * are required."
      />

      <section className="px-5 py-10 md:px-[60px] md:py-14">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
          <Form method="post" className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field as="select" label="Document type" name="type" value={type} onChange={(e) => setType(e.target.value)} required>
                <option value="">Select…</option>
                <option value="FIR">FIR (First Information Report)</option>
                <option value="RTI">RTI (Right to Information)</option>
              </Field>
              <Field as="select" label="Language" name="language" defaultValue="" required>
                <option value="">Select…</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </Field>
            </div>

            {/* Only the selected document's fields are rendered, so hidden fields
                are neither submitted nor reachable with the keyboard. */}
            <AnimatePresence mode="wait" initial={false}>
              {type && (
                <motion.div
                  key={type}
                  className="flex flex-col gap-6"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {type === 'FIR' ? (
                    <Section legend="FIR details">
                      <FieldGrid fields={FIR_FIELDS} />
                    </Section>
                  ) : (
                    RTI_SECTIONS.map((section) => (
                      <Section key={section.legend} legend={section.legend}>
                        <FieldGrid fields={section.fields} />
                      </Section>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-center">
              <motion.button
                type="submit"
                disabled={isSubmitting || !type}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {isSubmitting && <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" />}
                {isSubmitting ? 'Generating…' : 'Generate document'}
              </motion.button>
            </div>
          </Form>

          <AnimatePresence>
            {result?.error && (
              <motion.p
                role="alert"
                className="m-0 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <strong className="font-bold">Error:</strong> {result.error}
              </motion.p>
            )}
            {result?.draft && (
              <motion.div
                className="overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-gray-100 px-5 py-4">
                  <h2 className="m-0 text-lg font-bold text-gray-800">Document preview</h2>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download PDF
                  </button>
                </div>
                <div ref={previewRef} className="p-6 md:p-8">
                  <Markdown>{result.draft}</Markdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
