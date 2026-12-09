import { z } from "zod";

export const createStoreSchema = z.object({
  name: z.string().trim().min(2).max(40),
  logoUrl: z.url().optional(),
  bankCode: z.string().trim().min(3).max(10),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Account number must be 10 digits"),
  accountName: z.string().trim().min(2),
});

export type createStoreInput = z.infer<typeof createStoreSchema>;

export const updateStoreSchema = createStoreSchema.partial().extend({
  bio: z.string().trim().max(200).optional(),
  phone: z.string().trim().optional(),
});

export type updateStoreInput = z.infer<typeof updateStoreSchema>;
