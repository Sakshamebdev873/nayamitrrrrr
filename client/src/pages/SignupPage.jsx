import { Form, Link, redirect, useActionData, useNavigation } from 'react-router';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ROUTES } from '@/constants/routes';
import { Field } from '@/components/ui/Field';
import { EASE } from '@/constants/motion';

export const action = async ({ request }) => {
  const data = Object.fromEntries(await request.formData());

  if (data.password !== data.confirmPassword) {
    return { errors: { confirmPassword: 'Passwords do not match.' } };
  }

  try {
    await apiClient.post('/register', data);
    toast.success('Account created. Please log in.');
    return redirect(ROUTES.login);
  } catch (error) {
    return { error: getErrorMessage(error, 'Registration failed. Please try again.') };
  }
};

export default function SignupPage() {
  const navigation = useNavigation();
  const actionData = useActionData();
  const isSubmitting = navigation.state === 'submitting';
  const errors = actionData?.errors ?? {};

  return (
    <div className="flex flex-1 flex-col items-center px-5 py-12 md:py-16">
      <motion.div
        className="w-full max-w-[672px]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="mb-6 flex flex-col gap-2 text-center">
          <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.02em] text-gray-800 md:text-[30px]">
            Begin your journey to justice
          </h1>
          <p className="m-0 text-gray-600">Create a free account to save chats and track your cases.</p>
        </div>

        <Form
          method="post"
          className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100 sm:p-8"
        >
          <h2 className="m-0 text-lg font-semibold text-gray-800">Basic information</h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="First name" name="firstName" autoComplete="given-name" required />
            <Field label="Last name" name="lastName" autoComplete="family-name" required />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              label="Mobile number"
              name="number"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              autoComplete="tel-national"
              hint="10-digit mobile number"
              required
            />
            <Field label="Date of birth" name="date" type="date" autoComplete="bday" required />
          </div>
          <Field label="Email address" name="email" type="email" autoComplete="email" required />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              label="Create password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              hint="At least 6 characters"
              required
            />
            <Field
              label="Confirm password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword}
              required
            />
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-gray-100 px-4 py-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <span className="font-medium text-gray-800">Your data is secure</span>
              <span className="text-sm text-gray-600">
                We use industry-standard encryption to protect your personal information.
              </span>
            </div>
          </div>

          {actionData?.error && (
            <motion.p
              role="alert"
              className="m-0 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {actionData.error}
            </motion.p>
          )}

          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={{ scale: 0.98 }}
            className="rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? 'Creating account…' : 'Register'}
          </motion.button>
        </Form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to={ROUTES.login} className="font-semibold text-blue-600 hover:text-blue-800">
            Log in
          </Link>
        </p>
        <p className="mt-8 text-center text-xs text-gray-500">&copy; {new Date().getFullYear()} Nyay Mitra. All rights reserved.</p>
      </motion.div>
    </div>
  );
}
