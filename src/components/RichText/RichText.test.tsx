import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import RichText from ".";

it("renders paragraphs, grouped bullets, bold, and links", () => {
	const html = renderToStaticMarkup(
		<RichText>{"Intro [policy](/privacy).\n- **One** thing\n- Two <b>\nAfter"}</RichText>,
	).replace(/ (class|rel)="[^"]*"/g, "");
	expect(html).toContain(
		'<p>Intro <a href="/privacy">policy</a>.</p><ul><li><strong>One</strong> thing</li><li>Two &lt;b&gt;</li></ul><p>After</p>',
	);
});
