import { DEFAULT_REGION } from "@/content/zones";
import { RegionsStyled } from "./styled";

interface IRegionsProps {
	// The name for the page's own prices, for example "United Kingdom".
	defaultName: string;
	names: string[];
	// The zone in use; unset means the page's own prices.
	current?: string;
	// The section to come back to after switching.
	anchor: string;
}

// Lets a visitor correct the region the site guessed from their connection.
export default function Regions({ defaultName, names, current, anchor }: IRegionsProps) {
	const options = [
		{ label: defaultName, value: DEFAULT_REGION, on: !current },
		...names.map((name) => ({ label: name, value: name, on: name === current })),
	];
	return (
		<RegionsStyled aria-label="Prices for your region">
			<span>Prices for:</span>
			{options.map(({ label, value, on }) => (
				<a
					key={value}
					href={`?region=${encodeURIComponent(value)}#${anchor}`}
					aria-current={on ? "true" : undefined}
				>
					{label}
				</a>
			))}
		</RegionsStyled>
	);
}
