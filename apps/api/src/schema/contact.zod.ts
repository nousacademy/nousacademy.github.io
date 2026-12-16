import { z } from 'zod';

export const ContactSchema = z.object({
  name: z.string().trim().min(1).max(140),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000)
});

export type ContactSubmission = z.infer<typeof ContactSchema>;
