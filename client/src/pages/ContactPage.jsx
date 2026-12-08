import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Paperclip, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Field } from '@/components/ui/Field';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/Reveal';

const CASE_TYPES = ['Criminal', 'Civil', 'Family', 'Property', 'Cybercrime', 'Other'];
const URGENCY = ['Normal', 'Urgent', 'Immediate'];

export default function ContactPage() {
  const formRef = useRef(null);
  const [files, setFiles] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // NOTE: there is no backend endpoint for this form yet; the data is not sent anywhere.
    // `new FormData(e.currentTarget)` (with the `attachments` files) is ready to POST once one exists.
    toast.success('Your concern has been submitted. We will get in touch soon.');
    formRef.current?.reset();
    setFiles([]);
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Submit a legal concern"
        icon={Mail}
        width="max-w-3xl"
        description="Tell us what happened. Attach any documents that help explain your situation."
      />
      <section className="px-5 py-10 md:px-[60px] md:py-14">
        <Reveal
          as="form"
          ref={formRef}
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="mx-auto flex w-full max-w-3xl flex-col gap-5 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.12)] ring-1 ring-gray-100 md:p-8"
        >
          <Field label="Full name" name="fullName" autoComplete="name" required />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Field label="Phone number" name="phone" type="tel" autoComplete="tel" required />
          </div>
          <Field label="Address" name="address" autoComplete="street-address" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field as="select" label="Case type" name="caseType" defaultValue="" required>
              <option value="">Select case type</option>
              {CASE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Field>
            <Field as="select" label="Urgency" name="urgency" defaultValue="Normal">
              {URGENCY.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </Field>
          </div>
          <Field
            as="textarea"
            label="Case description"
            name="caseDescription"
            rows={5}
            placeholder="Describe your problem in detail…"
            required
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-gray-700">Supporting documents</span>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-4 text-sm text-gray-600 transition-colors focus-within:border-blue-500 hover:border-blue-300 hover:bg-blue-50/50">
              <Paperclip className="h-5 w-5 text-blue-600" aria-hidden="true" />
              {files.length ? `${files.length} file${files.length > 1 ? 's' : ''} selected` : 'Attach PDF, Word or image files'}
              <input
                type="file"
                name="attachments"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files))}
                className="sr-only"
              />
            </label>
            {files.length > 0 && (
              <ul className="m-0 mt-1 list-disc pl-5 text-sm text-gray-600">
                {files.map((file) => (
                  <li key={`${file.name}-${file.size}`}>{file.name}</li>
                ))}
              </ul>
            )}
          </div>

          <label className="flex items-start gap-3 text-sm text-gray-700">
            <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-blue-600" />
            I understand that the information provided will be reviewed and may be used for legal assistance purposes,
            and I consent to being contacted about this matter.
          </label>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Submit concern
          </motion.button>
        </Reveal>
      </section>
    </>
  );
}
