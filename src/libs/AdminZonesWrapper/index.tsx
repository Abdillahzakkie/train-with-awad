"use client";

import { useMemo, useState } from "react";
import {
	COUNTRY_CODES,
	DEFAULT_REGION,
	EU_CODES,
	hasAllPrices,
	type IPriceZone,
	type IZonePrice,
} from "@/content/zones";
import { useAdminCollection } from "@/libs/adminCollection";
import {
	AdminButton,
	AdminEmpty,
	AdminField,
	AdminInput,
	AdminModal,
	AdminMultiSelect,
	AdminNotice,
	AdminTable,
	AdminTextarea,
	AdminToggle,
	PageHeader,
} from "@/libs/adminUi";
import type { IPackage } from "@/types";

interface IZoneForm extends IPriceZone {
	status: "Published" | "Draft";
}

interface IZoneItem extends IZoneForm {
	id: string;
}

const EMPTY: IZoneForm = {
	name: "",
	countries: [],
	prices: [],
	payNote: "",
	cardPrice: "",
	cardText: "",
	status: "Draft",
};

export default function AdminZonesWrapper({ packages }: { packages: IPackage[] }) {
	const { items, isLoading, create, update, remove } = useAdminCollection<IZoneItem>("zones");
	const [form, setForm] = useState<IZoneForm | null>(null);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [deleting, setDeleting] = useState<IZoneItem | null>(null);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	const onSale = packages.filter((item) => item.name);
	const countries = useMemo(() => {
		const names = new Intl.DisplayNames(["en-GB"], { type: "region" });
		return COUNTRY_CODES.map((value) => ({ value, label: names.of(value) ?? value })).sort((a, b) =>
			a.label.localeCompare(b.label),
		);
	}, []);
	// A country gets one set of prices, so one that another zone has is not offered.
	const taken = new Set(items.filter((item) => item.id !== editingId).flatMap((item) => item.countries));

	const openForm = (item?: IZoneItem, message = "") => {
		setEditingId(item?.id ?? null);
		setError(message);
		setForm(item ?? EMPTY);
	};

	// What stops this zone being shown, in words for the owner.
	const missing = (zone: IPriceZone): string => {
		if (!zone.countries.length) return "Choose at least one country before you show this zone.";
		if (!hasAllPrices(onSale, zone)) return "Enter a price for every package before you show this zone.";
		return "";
	};

	const run = async (action: () => Promise<void>) => {
		setBusy(true);
		setError("");
		try {
			await action();
		} catch {
			setError("That didn't save. Check your connection and try again.");
		} finally {
			setBusy(false);
		}
	};

	const save = () => {
		if (!form) return;
		const name = form.name.trim();
		const prices = onSale.map((item) => priceOf(form, item.name)).filter((entry) => entry.price.trim());
		const { countries: codes, payNote, cardPrice, cardText, status } = form;
		const zone = { name, countries: codes, prices, payNote, cardPrice, cardText, status };
		const sameName = (item: IZoneItem) => item.id !== editingId && item.name.toLowerCase() === name.toLowerCase();

		let problem = status === "Published" ? missing(zone) : "";
		if (!name || name.toLowerCase() === DEFAULT_REGION) problem = "Give the zone a name, for example Europe.";
		else if (items.some(sameName)) problem = "Another zone already has that name.";
		if (problem) {
			setError(problem);
			return;
		}
		run(async () => {
			if (editingId) await update(editingId, zone);
			else await create(zone);
			setForm(null);
		});
	};

	const toggle = (item: IZoneItem, show: boolean) => {
		const problem = show ? missing(item) : "";
		if (problem) openForm(item, problem);
		else run(() => update(item.id, { status: show ? "Published" : "Draft" }));
	};

	const setPrice = (name: string, patch: Partial<IZonePrice>) =>
		setForm(
			(prev) =>
				prev && {
					...prev,
					prices: [
						...prev.prices.filter((entry) => entry.name !== name),
						{ ...priceOf(prev, name), ...patch },
					],
				},
		);

	return (
		<>
			<PageHeader
				title="Pricing zones"
				subtitle="Different online coaching prices for different countries. Everyone else sees the prices under Pages & text."
				action={
					<AdminButton variant="primary" onClick={() => openForm()}>
						Add zone
					</AdminButton>
				}
			/>

			{error && !form && !deleting && <AdminNotice tone="danger">{error}</AdminNotice>}

			{isLoading ? (
				<AdminNotice tone="info">Loading zones…</AdminNotice>
			) : items.length === 0 ? (
				<AdminEmpty title="No zones yet" description="Every visitor sees the same prices until you add one.">
					<AdminButton variant="primary" onClick={() => openForm()}>
						Add your first zone
					</AdminButton>
				</AdminEmpty>
			) : (
				<AdminTable
					columns={["Zone", "Countries", "Prices", "Shown", "Actions"]}
					head={
						<tr>
							<th>Zone</th>
							<th>Countries</th>
							<th>Prices</th>
							<th>Shown</th>
							<th>Actions</th>
						</tr>
					}
				>
					{items.map((item) => (
						<tr key={item.id}>
							<td>{item.name}</td>
							<td>{item.countries.length}</td>
							{/* A renamed or new package has no price here until the owner adds one. */}
							<td>
								{hasAllPrices(onSale, item)
									? onSale.map(({ name }) => priceOf(item, name).price).join(", ")
									: "Some are missing"}
							</td>
							<td>
								<AdminToggle
									checked={item.status === "Published"}
									label={item.status}
									onChange={(next) => toggle(item, next)}
								/>
							</td>
							<td>
								<span className="cell-actions">
									<AdminButton onClick={() => openForm(item)}>Edit</AdminButton>
									<AdminButton onClick={() => setDeleting(item)}>Delete</AdminButton>
								</span>
							</td>
						</tr>
					))}
				</AdminTable>
			)}

			<AdminModal
				open={form !== null}
				title={editingId ? "Edit zone" : "Add zone"}
				confirmLabel="Save"
				onConfirm={save}
				onCancel={() => {
					setForm(null);
					setError("");
				}}
				busy={busy}
			>
				{form && (
					<>
						<AdminField
							label="Name"
							htmlFor="z-name"
							required
							hint="Visitors see this, for example Europe."
						>
							<AdminInput
								id="z-name"
								value={form.name}
								maxLength={60}
								onChange={(e) => setForm({ ...form, name: e.target.value })}
							/>
						</AdminField>
						<AdminField
							label="Countries"
							htmlFor="z-countries"
							hint="Type to search. A country can be in one zone only."
						>
							<AdminMultiSelect
								id="z-countries"
								values={form.countries}
								options={countries.filter(({ value }) => !taken.has(value))}
								placeholder="Choose countries"
								onChange={(codes) => setForm({ ...form, countries: codes })}
							/>
							<AdminButton
								onClick={() =>
									setForm({
										...form,
										countries: [
											...new Set([
												...form.countries,
												...EU_CODES.filter((code) => !taken.has(code)),
											]),
										],
									})
								}
							>
								Add all EU countries
							</AdminButton>
						</AdminField>
						{onSale.map((item, i) => (
							<div key={item.name}>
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
							</div>
						))}
						<AdminField
							label="How they can pay"
							htmlFor="z-pay"
							hint="Shown under the packages. Only name payment methods that work in these countries. Leave it empty to show nothing."
						>
							<AdminTextarea
								id="z-pay"
								value={form.payNote}
								onChange={(e) => setForm({ ...form, payNote: e.target.value })}
							/>
						</AdminField>
						<AdminField
							label="Home page price"
							htmlFor="z-card-price"
							hint="On the online coaching card, for example From €349. Leave it empty to keep your main one."
						>
							<AdminInput
								id="z-card-price"
								value={form.cardPrice}
								onChange={(e) => setForm({ ...form, cardPrice: e.target.value })}
							/>
						</AdminField>
						<AdminField
							label="Home page text"
							htmlFor="z-card-text"
							hint="Your main text may mention a price in pounds. Leave this empty to keep it."
						>
							<AdminTextarea
								id="z-card-text"
								value={form.cardText}
								onChange={(e) => setForm({ ...form, cardText: e.target.value })}
							/>
						</AdminField>
						<AdminToggle
							checked={form.status === "Published"}
							label="Show on the public site"
							onChange={(next) => setForm({ ...form, status: next ? "Published" : "Draft" })}
						/>
						{error && <AdminNotice tone="danger">{error}</AdminNotice>}
					</>
				)}
			</AdminModal>

			<AdminModal
				open={deleting !== null}
				title="Delete this zone?"
				confirmLabel="Delete"
				danger
				onConfirm={() =>
					deleting &&
					run(async () => {
						await remove(deleting.id);
						setDeleting(null);
					})
				}
				onCancel={() => {
					setDeleting(null);
					setError("");
				}}
				busy={busy}
			>
				<p>Visitors from “{deleting?.name}” will see your main prices. You can't undo this.</p>
				{error && <AdminNotice tone="danger">{error}</AdminNotice>}
			</AdminModal>
		</>
	);
}

function priceOf(zone: IPriceZone, name: string): IZonePrice {
	return zone.prices.find((entry) => entry.name === name) ?? { name, price: "", note: "" };
}
