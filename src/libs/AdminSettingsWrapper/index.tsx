"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import useSWR from "swr";
import { api, fetcher } from "@/constants";
import { passwordProblem } from "@/constants/password";
import { useAdmin, useUnsavedWarning } from "@/libs/adminContext";
import { AdminButton, AdminField, AdminInput, AdminModal, AdminNotice, AdminSaveBar, PageHeader } from "@/libs/adminUi";
import { uploadMedia } from "@/libs/uploadMedia";
import { GroupStyled, LogoPreviewStyled, PasskeyListStyled } from "./styled";

// Matches DEFAULT_LOGO_URL on the server; used for the preview and the reset.
const DEFAULT_LOGO = "/brand/logo.jpg";

interface ISettings {
	coachNotifyEmail: string;
	emailFrom: string;
	logoUrl: string;
	faviconUrl: string;
}

interface IPasskey {
	id: string;
	deviceName: string;
	createdAt: string;
}

function formatWhen(iso: string): string {
	return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// A friendly default name for the device being registered, from the browser and
// platform, so a person doesn't have to name it.
function deviceLabel(): string {
	const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
	const os = /Mac/.test(ua)
		? "Mac"
		: /Windows/.test(ua)
			? "Windows"
			: /Android/.test(ua)
				? "Android"
				: /iPhone|iPad/.test(ua)
					? "iPhone or iPad"
					: /Linux/.test(ua)
						? "Linux"
						: "this device";
	const browser = /Edg/.test(ua)
		? "Edge"
		: /Chrome/.test(ua)
			? "Chrome"
			: /Firefox/.test(ua)
				? "Firefox"
				: /Safari/.test(ua)
					? "Safari"
					: "browser";
	return `${browser} on ${os}`;
}

interface IImageSettingProps {
	name: string;
	value: string;
	// What the reset button goes back to; empty shows no image.
	original: string;
	resetLabel: string;
	onChange: (url: string) => void;
}

// One brand image: its preview, an upload, and a way back.
function ImageSetting({ name, value, original, resetLabel, onChange }: IImageSettingProps) {
	const { toast } = useAdmin();
	const [busy, setBusy] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const upload = async (file: File) => {
		setBusy(true);
		try {
			if (!file.type.startsWith("image/")) throw new Error("Choose a PNG, JPG, or SVG image.");
			onChange(await uploadMedia(file));
		} catch (e) {
			toast((e as Error).message, "danger");
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className="panel">
			{value ? (
				<LogoPreviewStyled>
					<img src={value} alt={`Your ${name}`} />
				</LogoPreviewStyled>
			) : (
				<p>You have no {name} yet.</p>
			)}
			<div className="buttons">
				<AdminButton onClick={() => inputRef.current?.click()} disabled={busy}>
					{busy ? "Uploading…" : `Upload a new ${name}`}
				</AdminButton>
				{value !== original && <AdminButton onClick={() => onChange(original)}>{resetLabel}</AdminButton>}
			</div>
			<input
				ref={inputRef}
				type="file"
				accept="image/*"
				hidden
				aria-label={`Upload a new ${name}`}
				onChange={(e) => {
					const file = e.target.files?.[0];
					e.target.value = ""; // Let the same file be chosen again after an error.
					if (file) upload(file);
				}}
			/>
		</div>
	);
}

const NO_PASSWORDS = { current: "", next: "", again: "" };

// The signed-in person's own password.
function PasswordSetting() {
	const { email, toast } = useAdmin();
	const [form, setForm] = useState(NO_PASSWORDS);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);

	const save = async (e: FormEvent) => {
		e.preventDefault();
		const problem =
			passwordProblem(form.next) ?? (form.next === form.again ? "" : "The two new passwords don't match.");
		setError(problem);
		if (problem) return;
		setBusy(true);
		try {
			await api().post("/api/admin/password", { current: form.current, next: form.next });
			setForm(NO_PASSWORDS);
			toast("Password changed. Any other devices you were signed in on are signed out.");
		} catch (err) {
			const reason = isAxiosError(err) ? err.response?.data?.error : "";
			setError(reason || "Your password didn't change. Check your connection and try again.");
		} finally {
			setBusy(false);
		}
	};

	const field = (key: keyof typeof form, label: string, autoComplete: string, hint?: string) => (
		<AdminField label={label} htmlFor={`pw-${key}`} hint={hint}>
			<AdminInput
				id={`pw-${key}`}
				type="password"
				autoComplete={autoComplete}
				value={form[key]}
				onChange={(e) => setForm({ ...form, [key]: e.target.value })}
			/>
		</AdminField>
	);

	return (
		<GroupStyled>
			<div className="about">
				<h2>Password</h2>
				<p>Changing it signs you out on your other devices.</p>
			</div>
			<form className="panel" onSubmit={save}>
				{/* Tells a password manager whose password this is. */}
				<input type="email" autoComplete="username" value={email} readOnly hidden />
				{field("current", "Current password", "current-password")}
				{field("next", "New password", "new-password", "At least 10 characters.")}
				{field("again", "New password again", "new-password")}
				{error && <AdminNotice tone="danger">{error}</AdminNotice>}
				<div className="buttons">
					<AdminButton type="submit" disabled={busy || !form.current || !form.next}>
						{busy ? "Changing…" : "Change password"}
					</AdminButton>
				</div>
			</form>
		</GroupStyled>
	);
}

export default function AdminSettingsWrapper() {
	const router = useRouter();
	const {
		data,
		isLoading,
		error: passkeyError,
		mutate,
	} = useSWR<{ items: IPasskey[] }>("/api/admin/passkeys", fetcher);
	const passkeys = data?.items ?? [];

	const { canView, canEdit, toast } = useAdmin();
	const editable = canEdit("settings");
	const {
		data: settingsData,
		error: settingsError,
		mutate: mutateSettings,
	} = useSWR<{ settings: ISettings }>(canView("settings") ? "/api/admin/settings" : null, fetcher);
	const [draft, setDraft] = useState<ISettings | null>(null);
	const settings = draft ?? settingsData?.settings;
	const edit = (patch: Partial<ISettings>) =>
		setDraft((prev) => {
			const base = prev ?? settingsData?.settings;
			return base ? { ...base, ...patch } : prev;
		});
	const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(settingsData?.settings);
	useUnsavedWarning(dirty);

	const [adding, setAdding] = useState(false);
	const [removing, setRemoving] = useState<IPasskey | null>(null);
	const [saving, setSaving] = useState(false);

	const addDevice = async () => {
		setAdding(true);
		try {
			const optionsRes = await fetch("/api/auth/passkey/register/options", { method: "POST" });
			if (!optionsRes.ok) throw new Error("options");
			const options = await optionsRes.json();
			const response = await startRegistration({ optionsJSON: options });
			const verifyRes = await fetch("/api/auth/passkey/register/verify", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ response, deviceName: deviceLabel() }),
			});
			if (!verifyRes.ok) {
				const body = await verifyRes.json().catch(() => null);
				toast(
					body?.error === "Passkey already registered."
						? "This device already has a passkey."
						: "That didn't work. Try adding the passkey again.",
					"danger",
				);
				return;
			}
			toast("Passkey added. You can sign in with this device from now on.");
			await mutate();
		} catch (e) {
			// Dismissing the device prompt throws NotAllowedError — not an error.
			if ((e as Error).name !== "NotAllowedError") {
				toast("Passkeys aren't available on this device or browser.", "danger");
			}
		} finally {
			setAdding(false);
		}
	};

	const saveSettings = async () => {
		if (!draft) return;
		setSaving(true);
		try {
			await api().put("/api/admin/settings", draft);
			await mutateSettings();
			setDraft(null);
			// The logo in the menu is read on the server.
			router.refresh();
			toast("Settings saved.");
		} catch (e) {
			// The server says which field it refused.
			const reason = isAxiosError(e) ? e.response?.data?.error : "";
			toast(reason || "Your settings didn't save. Check your connection and try again.", "danger");
		} finally {
			setSaving(false);
		}
	};

	const confirmRemove = async () => {
		if (!removing) return;
		setRemoving(null);
		try {
			await api().delete(`/api/admin/passkeys/${removing.id}`);
			await mutate();
			toast("Passkey removed.");
		} catch {
			toast("Couldn't remove that passkey. Try again.", "danger");
		}
	};

	return (
		<>
			<PageHeader
				title="Settings"
				subtitle={
					canView("settings")
						? "Your logo and favicon, where application emails go, and how you sign in."
						: "How you sign in."
				}
			/>

			{settingsError && (
				<AdminNotice tone="danger">Couldn't load your settings. Refresh the page to try again.</AdminNotice>
			)}

			{settings && (
				<>
					<GroupStyled disabled={!editable}>
						<div className="about">
							<h2>Logo</h2>
							<p>Shown at the top of your site and in this admin. A wide logo works best.</p>
						</div>
						<ImageSetting
							name="logo"
							value={settings.logoUrl || DEFAULT_LOGO}
							original={DEFAULT_LOGO}
							resetLabel="Go back to the original"
							onChange={(logoUrl) => edit({ logoUrl })}
						/>
					</GroupStyled>

					<GroupStyled disabled={!editable}>
						<div className="about">
							<h2>Favicon</h2>
							<p>
								The small icon in the browser tab, and on a phone's home screen. Use a square PNG, at
								least 192 by 192 pixels.
							</p>
						</div>
						<ImageSetting
							name="favicon"
							value={settings.faviconUrl}
							original=""
							resetLabel="Remove"
							onChange={(faviconUrl) => edit({ faviconUrl })}
						/>
					</GroupStyled>

					<GroupStyled disabled={!editable}>
						<div className="about">
							<h2>Application emails</h2>
							<p>You get an email each time someone applies for coaching.</p>
						</div>
						<div className="panel">
							<AdminField label="Send them to" htmlFor="set-coach" hint="The inbox you check every day.">
								<AdminInput
									id="set-coach"
									type="email"
									value={settings.coachNotifyEmail}
									onChange={(e) => edit({ coachNotifyEmail: e.target.value })}
								/>
							</AdminField>
							<AdminField
								label="Send them from"
								htmlFor="set-from"
								hint="An address on a domain you've verified in Resend, for example TrainwithAwad <hello@trainwithawad.com>."
							>
								<AdminInput
									id="set-from"
									value={settings.emailFrom}
									onChange={(e) => edit({ emailFrom: e.target.value })}
								/>
							</AdminField>
						</div>
					</GroupStyled>
				</>
			)}

			<PasswordSetting />

			<GroupStyled>
				<div className="about">
					<h2>Passkeys</h2>
					<p>
						A passkey lets you sign in with your fingerprint, face or device PIN instead of a password. Add
						one on each device you use.
					</p>
				</div>
				<div className="panel">
					{passkeyError ? (
						<AdminNotice tone="danger">
							Couldn't load your passkeys. Refresh the page to try again.
						</AdminNotice>
					) : isLoading ? (
						<p>Loading…</p>
					) : passkeys.length === 0 ? (
						<p>You have no passkeys yet, so you sign in with your email and password.</p>
					) : (
						<PasskeyListStyled>
							{passkeys.map((passkey) => (
								<li key={passkey.id}>
									<span>
										<strong>{passkey.deviceName}</strong>
										Added {formatWhen(passkey.createdAt)}
									</span>
									<AdminButton
										aria-label={`Remove ${passkey.deviceName}`}
										onClick={() => setRemoving(passkey)}
									>
										Remove
									</AdminButton>
								</li>
							))}
						</PasskeyListStyled>
					)}
					<div className="buttons">
						<AdminButton onClick={addDevice} disabled={adding}>
							{adding ? "Waiting for your device…" : "Add this device"}
						</AdminButton>
					</div>
				</div>
			</GroupStyled>

			<AdminSaveBar dirty={dirty} saving={saving} onSave={saveSettings} onDiscard={() => setDraft(null)} />

			<AdminModal
				open={removing !== null}
				small
				title="Remove this passkey?"
				confirmLabel="Remove"
				cancelLabel="Keep it"
				danger
				onConfirm={confirmRemove}
				onCancel={() => setRemoving(null)}
			>
				{removing && (
					<p>
						{passkeys.length === 1
							? "This is your only passkey. You'll sign in with your email and password until you add another."
							: `You'll no longer be able to sign in with “${removing.deviceName}”.`}
					</p>
				)}
			</AdminModal>
		</>
	);
}
