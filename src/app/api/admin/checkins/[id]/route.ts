import { Checkin } from "@/server/models/Checkin";
import { inboxItemRoutes } from "../../_inbox";

export const { GET, PATCH, DELETE } = inboxItemRoutes(Checkin);
