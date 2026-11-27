import { Form } from 'antd';
import { useState } from 'react';
import { useLogoutMutation, useUpdateMeMutation } from '@/common/CommonApi';
import type { AuthUser } from '@/common/CommonDto';
import { apiErrorMessage } from '@/lib/apiError';
import type { CompleteProfileLayoutProps, DetailsFormValues } from '@/pages/auth/types/auth.dto';

/** Collects a customer's missing name or mobile number (/login and the log-in popup); saving it updates the user.
 * The popup calls it before anyone is signed in (null); the form only shows once they are. */
export const useCompleteProfile = (user: AuthUser | null): CompleteProfileLayoutProps => {
  const [form] = Form.useForm<DetailsFormValues>();
  const [updateMe, { isLoading }] = useUpdateMeMutation();
  const [logout] = useLogoutMutation();
  const [error, setError] = useState<string>();

  return {
    email: user?.email ?? '',
    form,
    initialValues: { name: user?.name ?? undefined, phone: user?.phone?.replace(/^\+91/, '') },
    submitting: isLoading,
    error,
    onSubmit: async ({ name, phone }) => {
      setError(undefined);
      try {
        await updateMe({ name: name.trim(), phone }).unwrap();
      } catch (e) {
        setError(apiErrorMessage(e));
      }
    },
    onLogout: () => void logout(),
  };
};
