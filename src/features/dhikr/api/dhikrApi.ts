import { z } from "zod";
import { api } from "@/lib/axios";
import { handleApiError } from "@/lib/handleApiError";

export const createUserResponseSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  username: z.string(),
  email: z.email(),
  avatar: z.string().nullable(),
  settings: z.object({
    theme: z.string(),
    haptics: z.boolean(),
    sound: z.boolean(),
    dailyGoal: z.number().int(),
  }),
  createdAt: z.iso.datetime(),
  editedAt: z.iso.datetime(),
});

export type CreateUserResponseType = z.infer<typeof createUserResponseSchema>;

const createDhikrSchema = z.object({
  title: z.string(),
  target: z.number(),
});

const createDhikrResponseSchema = createDhikrSchema.extend({
  id: z.number().int(),
  userId: z.number().int(),
  value: z.number().int(),
  priority: z.number().int(),
  pinned: z.boolean(),
  createdAt: z.iso.datetime(),
  editedAt: z.iso.datetime(),
  lastCountedAt: z.iso.datetime().nullable(),
});

const getDhikrResponseSchema = createDhikrResponseSchema;
const getUserDhikrsResponseSchema = z.array(getDhikrResponseSchema);

export type createDhikrResponseType = z.infer<typeof createDhikrResponseSchema>;
export type createDhikrType = z.infer<typeof createDhikrSchema>;
export type getDhikrResponseType = z.infer<typeof getDhikrResponseSchema>;
export type getDhikrType = Pick<createDhikrResponseType, "id">;
export type getUserDhikrsType = Pick<CreateUserResponseType, "id">;
export type getUserDhikrsResponseType = z.infer<
  typeof getUserDhikrsResponseSchema
>;

async function createDhikr(
  payload: createDhikrType,
): Promise<createDhikrResponseType> {
  try {
    const raw = await api.post("/users/1/dhikrs", payload);

    const parsed = createDhikrResponseSchema.parse(raw);

    return parsed;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
}

async function getUserDhikrs(
  payload: getUserDhikrsType,
): Promise<getUserDhikrsResponseType> {
  try {
    const raw = await api.get("/users/1/dhikrs");

    const parsed = getUserDhikrsResponseSchema.parse(raw);
    return parsed;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
}
