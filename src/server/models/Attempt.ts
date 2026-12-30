import { type Model, model, models, Schema } from "mongoose";

// How often one visitor did something in one window of time; see rateLimit.
// MongoDB deletes each count once its window has passed.
interface IAttempt {
	_id: string;
	count: number;
	expiresAt: Date;
}

const attemptSchema = new Schema<IAttempt>({
	_id: { type: String, required: true },
	count: { type: Number, default: 0 },
	expiresAt: { type: Date, required: true, expires: 0 },
});

// Reuse the compiled model across hot reloads; defining it twice throws.
export const Attempt: Model<IAttempt> =
	(models.Attempt as Model<IAttempt>) ?? model<IAttempt>("Attempt", attemptSchema);
