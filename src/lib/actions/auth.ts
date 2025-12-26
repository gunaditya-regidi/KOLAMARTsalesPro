'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { encrypt } from '@/lib/session';

const validEmployeeIds = Array.from({ length: 10 }, (_, i) => `SME${i + 1}`);

const loginSchema = z.object({
  employeeId: z.string().refine(
    (id) => validEmployeeIds.includes(id.toUpperCase()),
    {
      message: 'Invalid Employee ID. Use SME1 to SME10.',
    }
  ),
});

export type LoginFormState = {
  message?: string;
  success: boolean;
};

export async function login(
  prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const validatedFields = loginSchema.safeParse({
    employeeId: formData.get('employeeId'),
  });

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.flatten().fieldErrors.employeeId?.[0],
      success: false,
    };
  }

  const { employeeId } = validatedFields.data;

  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  const session = await encrypt({ employeeId, expires });

  cookies().set('session', session, { expires, httpOnly: true });

  redirect('/');
}

export async function logout() {
  cookies().set('session', '', { expires: new Date(0) });
  redirect('/login');
}
