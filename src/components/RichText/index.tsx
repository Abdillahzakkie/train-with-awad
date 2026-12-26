import type { ReactNode } from "react";
import { RichTextStyled } from "./styled";

const TOKEN = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;

// **bold** and [label](link) inside one line of text.
export function inlineText(text: string, newTab = false): ReactNode[] {
	const nodes: ReactNode[] = [];
	let last = 0;
	for (const match of text.matchAll(TOKEN)) {
		const [token, bold, label, href] = match;
		nodes.push(text.slice(last, match.index));
		nodes.push(
			bold ? (
				<strong key={match.index}>{bold}</strong>
			) : (
				<a key={match.index} href={href} target={newTab ? "_blank" : undefined} rel="noreferrer">
					{label}
				</a>
			),
		);
		last = match.index + token.length;
	}
	nodes.push(text.slice(last));
	return nodes;
}

// Admin-editable long text: a line is a paragraph, and a line starting "- " is a
// bullet.
export default function RichText({ children }: { children: string }) {
	const blocks: { bullets: boolean; lines: string[] }[] = [];
	for (const line of children.split("\n").filter((entry) => entry.trim())) {
		const bullets = line.startsWith("- ");
		const previous = blocks.at(-1);
		if (bullets && previous?.bullets) previous.lines.push(line.slice(2));
		else blocks.push({ bullets, lines: [bullets ? line.slice(2) : line] });
	}
	return (
		<RichTextStyled>
			{blocks.map(({ bullets, lines }) =>
				bullets ? (
					<ul key={lines[0]}>
						{lines.map((line) => (
							<li key={line}>{inlineText(line)}</li>
						))}
					</ul>
				) : (
					<p key={lines[0]}>{inlineText(lines[0])}</p>
				),
			)}
		</RichTextStyled>
	);
}
