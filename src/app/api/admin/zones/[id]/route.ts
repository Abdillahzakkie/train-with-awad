import { PriceZone } from "@/server/models/PriceZone";
import { itemRoutes, preparePriceZone } from "../../_crud";

const handlers = itemRoutes(PriceZone, "plans", preparePriceZone);

export const PUT = handlers.PUT;
export const DELETE = handlers.DELETE;
