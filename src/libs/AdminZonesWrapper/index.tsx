"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
	COUNTRY_CODES,
	DEFAULT_REGION,
	EU_CODES,
	hasAllPrices,
	type IPriceZone,
	type IZonePrice,
} from "@/content/zones";
import AdminCollection, { type IFormProps, type TStatus } from "@/libs/AdminCollection";
import { useAdminCollection } from "@/libs/adminCollection";
import { AdminButton, AdminField, AdminInput, AdminMultiSelect, AdminTextarea, PairStyled } from "@/libs/adminUi";
import type { IPackage } from "@/types";

interface IZoneForm extends IPriceZone {
	status: TStatus;
}

interface IZoneItem extends IZoneForm {
	id: string;
	order: number;
}

const BLANK: IZoneForm = {
	name: "",
	countries: [],
	prices: [],
	payNote: "",
	cardPrice: "",
	cardText: "",
	status: "Draft",
};

function priceOf(zone: IPriceZone, name: string): IZonePrice {
	return zone.prices.find((entry) => entry.name === name) ?? { name, price: "", note: "" };
}

export default function AdminZonesWrapper({ packages }: { packages: IPackage[] }) {
	const onSale = packages.filter((item) => item.name);

	const validate = (form: IZoneForm, others: IZoneItem[]) => {
		const errors: Record<string, string> = {};
		const name = form.name.trim().toLowerCase();
		if (!name || name === DEFAULT_REGION) errors.name = "Give the zone a name, for example Europe.";
		else if (others.some((item) => item.name.toLowerCase() === name)) errors.name = "Another zone has that name.";
		if (form.status === "Published") {
			if (!form.countries.length) errors.countries = "Choose at least one country before you show this zone.";
			if (!hasAllPrices(onSale, form))
				errors.prices = "Enter a price for every package before you show this zone.";
		}
		return errors;
	};

	return (
		<AdminCollection<IZoneItem, IZoneForm>
			resource="zones"
			permission="plans"
			title="Pricing zones"
			subtitle={
				<>
					Different online coaching prices for different countries. Everyone else sees your main prices, which
					you set in <Link href="/admin/content?page=online-coaching">Pages → Online coaching</Link>.
				</>
			}
			noun="zone"
			emptyText="Every visitor sees the same prices until you add a zone."
			deleteText="will be deleted, and its visitors will see your main prices."
			fixedOrder
			blank={BLANK}
			toForm={({ name, countries, prices, payNote, cardPrice, cardText, status }) => ({
				name,
				countries,
				prices,
				payNote,
				cardPrice,
				cardText,
				status,
			})}
			toPayload={(form) => ({
				...form,
				name: form.name.trim(),
				prices: onSale.map((item) => priceOf(form, item.name)).filter((entry) => entry.price.trim()),
			})}
			validate={validate}
			row={(item) => ({
				title: item.name,
				meta: (
					<>
						{item.countries.length} {item.countries.length === 1 ? "country" : "countries"} ·{" "}
						{/* A renamed or new package has no price here until the owner adds one. */}
						{hasAllPrices(onSale, item) ? (
							onSale.map(({ name }) => priceOf(item, name).price).join(", ")
						) : (
							<span className="warn">Some prices are missing</span>
						)}
					</>
				),
			})}
		>
			{(props) => <ZoneFields {...props} onSale={onSale} />}
		</AdminCollection>
	);
}

function ZoneFields({ form, set, errors, editingId, onSale }: IFormProps<IZoneForm> & { onSale: IPackage[] }) {
	const { items } = useAdminCollection<IZoneItem>("zones");
	const countries = useMemo(() => {
		const names = new Intl.DisplayNames(["en-GB"], { type: "region" });
		return COUNTRY_CODES.map((value) => ({ value, label: names.of(value) ?? value })).sort((a, b) =>
			a.label.localeCompare(b.label),
		);
	}, []);
	// A country gets one set of prices, so one that another zone has is not offered.
	const taken = new Set(items.filter((item) => item.id !== editingId).flatMap((item) => item.countries));

	const setPrice = (name: string, patch: Partial<IZonePrice>) =>
		set({
			prices: [...form.prices.filter((entry) => entry.name !== name), { ...priceOf(form, name), ...patch }],
		});

	return (
		<>
			<AdminField
				label="Name"
				htmlFor="z-name"
				required
				error={errors.name}
				hint="Visitors see this, for example Europe."
			>
				<AdminInput
					id="z-name"
					value={form.name}
					maxLength={60}
					onChange={(e) => set({ name: e.target.value })}
				/>
			</AdminField>
			<AdminField
				label="Countries"
				htmlFor="z-countries"
				error={errors.countries}
				hint="Type to search. A country can be in one zone only."
			>
				<AdminMultiSelect
					id="z-countries"
					values={form.countries}
					options={countries.filter(({ value }) => !taken.has(value))}
					placeholder="Choose countries"
					onChange={(codes) => set({ countries: codes })}
				/>
				<div>
					<AdminButton
						onClick={() =>
							set({
								countries: [
									...new Set([...form.countries, ...EU_CODES.filter((code) => !taken.has(code))]),
								],
							})
						}
					>
						Add all EU countries
					</AdminButton>
				</div>
			</AdminField>
			{onSale.map((item, i) => (
				<PairStyled key={item.name}>
					<AdminField
						label={`${item.name}: price`}
						htmlFor={`z-price-${i}`}
						hint={`With the currency, for example €349. Your main price is ${item.price}.`}
					>
						<AdminInput
							id={`z-price-${i}`}
							value={priceOf(form, item.name).price}
							maxLength={60}
							onChange={(e) => setPrice(item.name, { price: e.target.value })}
						/>
					</AdminField>
					<AdminField
						label={`${item.name}: small text`}
						htmlFor={`z-note-${i}`}
						hint="For example, about €116 a month. Leave it empty to show nothing."
					>
						<AdminInput
							id={`z-note-${i}`}
							value={priceOf(form, item.name).note}
							maxLength={200}
							onChange={(e) => setPrice(item.name, { note: e.target.value })}
						/>
					</AdminField>
				</PairStyled>
			))}
			{errors.prices && (
				<span className="err" role="alert">
					{errors.prices}
				</span>
			)}
			<AdminField
				label="How they can pay"
				htmlFor="z-pay"
				hint="Shown under the packages. Only name payment methods that work in these countries. Leave it empty to show nothing."
			>
				<AdminTextarea id="z-pay" value={form.payNote} onChange={(e) => set({ payNote: e.target.value })} />
			</AdminField>
			<AdminField
				label="Home page price"
				htmlFor="z-card-price"
				hint="On the online coaching card, for example From €349. Leave it empty to show “From” and your lowest price above."
			>
				<AdminInput
					id="z-card-price"
					value={form.cardPrice}
					onChange={(e) => set({ cardPrice: e.target.value })}
				/>
			</AdminField>
			<AdminField
				label="Home page text"
				htmlFor="z-card-text"
				hint="Leave it empty to use your main text, without any sentence that mentions pounds."
			>
				<AdminTextarea
					id="z-card-text"
					value={form.cardText}
					onChange={(e) => set({ cardText: e.target.value })}
				/>
			</AdminField>
		</>
	);
}
