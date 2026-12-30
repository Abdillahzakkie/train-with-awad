/**
 * The WhatsApp chat link for a number as someone typed it, or undefined when it
 * can't be a full number. A leading 0 is read as a UK number.
 */
export function whatsappLink(typed?: string): string | undefined {
	const raw = (typed ?? "").replace(/\(0\)/g, "").trim();
	let digits = raw.replace(/\D/g, "");
	if (digits.startsWith("00")) digits = digits.slice(2);
	else if (digits.startsWith("0") && !raw.startsWith("+")) digits = `44${digits.slice(1)}`;
	return /^[1-9]\d{9,14}$/.test(digits) ? `https://wa.me/${digits}` : undefined;
}
