import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('ایمیل معتبر وارد کنید'),
  password: z.string().min(6, 'رمز عبور حداقل 6 کاراکتر'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
