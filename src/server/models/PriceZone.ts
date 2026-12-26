import mongoose, { type HydratedDocument, type InferSchemaType, type Model, model, Schema } from "mongoose";

// Online coaching prices for a set of countries, editable in the admin. Mirrors
// content/zones plus the `order`/`status` fields every admin-managed collection
// carries. A zone starts as a draft so half-entered prices never show.
const priceZoneSchema = new Schema(
	{
		name: { type: String, required: true },
		countries: { type: [String], default: [] },
		prices: { type: [{ _id: false, name: String, price: String, note: String }], default: [] },
		payNote: { type: String, default: "" },
		cardPrice: { type: String, default: "" },
		cardText: { type: String, default: "" },
		order: { type: Number, default: 0 },
		status: { type: String, enum: ["Published", "Draft"], default: "Draft" },
	},
	{ timestamps: true },
);

type TPriceZoneFields = InferSchemaType<typeof priceZoneSchema> & { createdAt: Date };
export type TPriceZoneDoc = HydratedDocument<TPriceZoneFields>;

// Reuse the compiled model across hot reloads; defining it twice throws.
export const PriceZone: Model<TPriceZoneFields> =
	(mongoose.models.PriceZone as Model<TPriceZoneFields>) ?? model<TPriceZoneFields>("PriceZone", priceZoneSchema);
