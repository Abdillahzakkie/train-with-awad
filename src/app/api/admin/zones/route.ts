import { PriceZone } from "@/server/models/PriceZone";
import { collectionRoutes, preparePriceZone } from "../_crud";

// Zones are coaching prices, so the "plans" permission covers them.
const handlers = collectionRoutes(PriceZone, "plans", preparePriceZone);

export const GET = handlers.GET;
export const POST = handlers.POST;
