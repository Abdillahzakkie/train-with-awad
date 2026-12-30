import { connectToDatabase } from "@/server/db/connect";
import { Checkin, type TCheckinDoc } from "@/server/models/Checkin";
import { notifyCheckin } from "@/server/services/email";
import type { TCheckin } from "@/server/validators/checkin";

// Record one check-in, then tell the coach. As with an application, a failed
// email does not fail the request: the answers are already saved.
export async function createCheckin(answers: TCheckin): Promise<TCheckinDoc> {
	await connectToDatabase();
	const { name, email } = answers;
	const checkin = await Checkin.create({ name, email, answers });
	try {
		await notifyCheckin(name);
	} catch (error) {
		console.error("notify coach failed; check-in is saved", { checkinId: String(checkin._id), error });
	}
	return checkin;
}
