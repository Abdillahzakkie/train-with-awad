import { Lead } from "@/server/models/Lead";
import { inboxListRoute } from "../_inbox";

export const GET = inboxListRoute(Lead);
