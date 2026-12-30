import { Lead } from "@/server/models/Lead";
import { inboxItemRoutes } from "../../_inbox";

export const { GET, PATCH, DELETE } = inboxItemRoutes(Lead);
