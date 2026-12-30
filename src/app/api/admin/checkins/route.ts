import { Checkin } from "@/server/models/Checkin";
import { inboxListRoute } from "../_inbox";

export const GET = inboxListRoute(Checkin);
