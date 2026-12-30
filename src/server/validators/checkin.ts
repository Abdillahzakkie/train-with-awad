import type { z } from "zod";
import { CHECKIN_STEPS } from "@/content/checkin";
import { answersSchema } from "./lead";

export type TCheckin = Record<string, unknown> & { name: string; email: string };

// The whole check-in, as POST /api/checkins receives it.
export const checkinSchema = answersSchema(
	CHECKIN_STEPS.flatMap((step) => step.questions),
) as unknown as z.ZodType<TCheckin>;
