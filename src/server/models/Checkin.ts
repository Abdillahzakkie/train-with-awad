import { type HydratedDocument, type InferSchemaType, type Model, model, models, Schema } from "mongoose";

// One client's weekly check-in. `answers` holds every answer; name and email are
// lifted out for the admin list.
const checkinSchema = new Schema(
	{
		name: { type: String, required: true },
		email: { type: String, required: true },
		answers: { type: Schema.Types.Mixed, required: true },
		status: { type: String, enum: ["New", "Handled"], default: "New" },
		handledAt: { type: Date },
	},
	{ timestamps: { createdAt: true, updatedAt: false } },
);

type TCheckinFields = InferSchemaType<typeof checkinSchema> & { createdAt: Date };
export type TCheckinDoc = HydratedDocument<TCheckinFields>;

// Reuse the compiled model across hot reloads; defining it twice throws.
export const Checkin: Model<TCheckinFields> =
	(models.Checkin as Model<TCheckinFields>) ?? model<TCheckinFields>("Checkin", checkinSchema);
