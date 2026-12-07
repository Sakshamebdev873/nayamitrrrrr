import { Form, Link, redirect, useActionData, useNavigation } from 'react-router';
import { toast } from 'sonner';
import apiClient from '@/api/apiClient';
import { getSessionUser } from '@/api/auth';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ROUTES } from '@/constants/routes';
import { Field } from '@/components/ui/Field';
import { PasswordField } from '@/components/ui/PasswordField';
import { AuthError, AuthShell, AuthSubmit } from '@/components/auth/AuthShell';

// Keep in step with the server's rules in controllers/authController.js.
const MIN_PASSWORD_LENGTH = 8;
const MIN_AGE_YEARS = 13;

/** Latest date of birth allowed, as YYYY-MM-DD. */
const latestBirthDate = () => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - MIN_AGE_YEARS);
  return date.toISOString().slice(0, 10);
};

/** Already logged in? Go straight to the assistant instead of showing the form. */
export const loader = async () => {
  const user = await getSessionUser();
  return user ? redirect(ROUTES.chat(user.id)) : null;
};

export const action = async ({ request }) => {
  const data = Object.fromEntries(await request.formData());

  if (data.password !== data.confirmPassword) {
    return { errors: { confirmPassword: 'Passwords do not match.' } };
  }

  try {
    // The server logs the new user in, so go straight to the assistant.
    const res = await apiClient.post('/register', data);
    toast.success(`Account created. Welcome, ${data.firstName.trim()}!`);
    return redirect(ROUTES.chat(res.data.userId));
  } catch (error) {
    return { error: getErrorMessage(error, 'Could not create your account. Please try again.') };
  }
};

function FormSection({ title, children }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
      <legend className="mb-4 p-0 text-[15px] font-semibold text-gray-800">{title}</legend>
      {children}
    </fieldset>
  );
}

export default function SignupPage() {
  const navigation = useNavigation();
  const actionData = useActionData();
  const isSubmitting = navigation.state === 'submitting';
  const errors = actionData?.errors ?? {};

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save your chats with the legal assistant and keep track of your cases."
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.login} className="font-semibold text-blue-600 hover:text-blue-800">
            Log in
          </Link>
        </>
      }
    >
      <Form method="post" className="flex flex-col gap-7">
        <FormSection title="About you">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="First name" name="firstName" autoComplete="given-name" maxLength={50} required />
            <Field label="Last name" name="lastName" autoComplete="family-name" maxLength={50} required />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Mobile number"
              name="number"
              type="tel"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              title="A 10-digit mobile number starting with 6, 7, 8 or 9"
              maxLength={10}
              autoComplete="tel-national"
              placeholder="98765 43210"
              hint="10 digits, no country code"
              required
            />
            <Field label="Date of birth" name="date" type="date" autoComplete="bday" max={latestBirthDate()} required />
          </div>
        </FormSection>

        <FormSection title="Sign-in details">
          <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PasswordField
              label="Password"
              name="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={72}
              hint={`At least ${MIN_PASSWORD_LENGTH} characters`}
              required
            />
            <PasswordField
              label="Confirm password"
              name="confirmPassword"
              autoComplete="new-password"
              error={errors.confirmPassword}
              required
            />
          </div>
        </FormSection>

        <div className="flex flex-col gap-4">
          <AuthError>{actionData?.error}</AuthError>
          <AuthSubmit isSubmitting={isSubmitting} pendingLabel="Creating account…">
            Create account
          </AuthSubmit>
          <p className="m-0 text-center text-xs text-gray-500">
            We store only a scrambled (hashed) form of your password, so no one can read it.
          </p>
        </div>
      </Form>
    </AuthShell>
  );
}
