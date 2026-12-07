import { Form, Link, redirect, useActionData, useNavigation } from 'react-router';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getSessionUser } from '@/api/auth';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ROUTES } from '@/constants/routes';
import { Field } from '@/components/ui/Field';
import { PasswordField } from '@/components/ui/PasswordField';
import { AuthError, AuthShell, AuthSubmit } from '@/components/auth/AuthShell';

/** Already logged in? Go straight to the assistant instead of showing the form. */
export const loader = async () => {
  const user = await getSessionUser();
  return user ? redirect(ROUTES.chat(user.id)) : null;
};

export const action = async ({ request }) => {
  const data = Object.fromEntries(await request.formData());
  try {
    const res = await apiClient.post('/login', data);
    toast.success('Logged in');
    return redirect(ROUTES.chat(res.data.userId));
  } catch (error) {
    return { error: getErrorMessage(error, 'Could not log in. Check your email and password, then try again.') };
  }
};

export default function LoginPage() {
  const navigation = useNavigation();
  const actionData = useActionData();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to pick up your saved chats and cases."
      footer={
        <>
          New to Nyay Mitra?{' '}
          <Link to={ROUTES.signup} className="font-semibold text-blue-600 hover:text-blue-800">
            Create an account
          </Link>
        </>
      }
    >
      <Form method="post" className="flex flex-col gap-5">
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        <PasswordField label="Password" name="password" autoComplete="current-password" required />

        <AuthError>{actionData?.error}</AuthError>

        <AuthSubmit isSubmitting={isSubmitting} pendingLabel="Logging in…">
          Log in
        </AuthSubmit>
      </Form>
    </AuthShell>
  );
}
