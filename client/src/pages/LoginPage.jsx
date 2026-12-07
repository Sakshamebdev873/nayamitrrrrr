import { useEffect } from 'react';
import { Form, Link, redirect, useActionData, useNavigate, useNavigation } from 'react-router';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getSessionUser } from '@/api/auth';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ROUTES } from '@/constants/routes';
import { Field } from '@/components/ui/Field';
import { EASE } from '@/constants/motion';

export const action = async ({ request }) => {
  const data = Object.fromEntries(await request.formData());
  try {
    const res = await apiClient.post('/login', data);
    toast.success('Logged in successfully');
    return redirect(ROUTES.chat(res.data.userId));
  } catch (error) {
    return { error: getErrorMessage(error, 'Login failed. Check your email and password.') };
  }
};

export default function LoginPage() {
  const navigate = useNavigate();
  const navigation = useNavigation();
  const actionData = useActionData();
  const isSubmitting = navigation.state === 'submitting';

  // Already signed in? Skip the form.
  useEffect(() => {
    let cancelled = false;
    getSessionUser().then((user) => {
      if (user && !cancelled) navigate(ROUTES.chat(user.id), { replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="flex flex-1 items-start justify-center px-5 py-12 md:py-16">
      <motion.div
        className="w-full max-w-[443px]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="mb-6 flex flex-col gap-2 text-center">
          <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.02em] text-gray-800">Welcome back</h1>
          <p className="m-0 text-gray-600">Log in to continue with your legal assistant.</p>
        </div>

        <Form
          method="post"
          className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(30,64,175,0.14)] ring-1 ring-gray-100 sm:p-8"
        >
          <Field label="Email" name="email" type="email" autoComplete="email" required />
          <Field label="Password" name="password" type="password" autoComplete="current-password" required />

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
            className="mt-1 rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? 'Logging in…' : 'Log In'}
          </motion.button>

          <p className="m-0 flex items-center justify-center gap-1.5 text-sm text-gray-500">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Your information is encrypted and secure
          </p>
        </Form>

        <p className="mt-6 text-center text-sm text-gray-600">
          New to Nyay Mitra?{' '}
          <Link to={ROUTES.signup} className="font-semibold text-blue-600 hover:text-blue-800">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
