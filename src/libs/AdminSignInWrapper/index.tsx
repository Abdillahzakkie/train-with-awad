"use client";

import { browserSupportsWebAuthn, startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import { AdminButton, AdminField, AdminInput, AdminNotice } from "@/libs/adminUi";
import { SignCard, SignInShell } from "./styled";

// Two ways in, both in view: a passkey, or an email and password.
export default function AdminSignInWrapper({ logoUrl }: { logoUrl: string }) {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);

	const goNext = () => {
		const next = new URLSearchParams(window.location.search).get("next");
		router.push(next?.startsWith("/admin") ? next : "/admin");
	};

	const signInWithPasskey = async () => {
		setBusy(true);
		setError("");
		try {
			const optionsRes = await fetch("/api/auth/passkey/authenticate/options", { method: "POST" });
			if (!optionsRes.ok) throw new Error("options");
			const options = await optionsRes.json();
			const response = await startAuthentication({ optionsJSON: options });
			const verifyRes = await fetch("/api/auth/passkey/authenticate/verify", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ response }),
			});
			if (!verifyRes.ok) {
				setError("That passkey was not recognised. Try again, or use your email and password.");
				return;
			}
			goNext();
		} catch (e) {
			// A person who dismisses the prompt throws NotAllowedError — not worth an error.
			if ((e as Error).name !== "NotAllowedError") {
				setError(
					browserSupportsWebAuthn()
						? "Passkey sign-in didn't work. Try again, or use your email and password."
						: "Passkeys are not available on this device. Use your email and password instead.",
				);
			}
		} finally {
			setBusy(false);
		}
	};

	const signInWithPassword = async () => {
		setBusy(true);
		setError("");
		try {
			const res = await fetch("/api/auth/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password }),
			});
			if (!res.ok) {
				setError(
					res.status === 401
						? "That email and password did not match. Check them and try again."
						: res.status === 429
							? "Too many tries. Wait 15 minutes, then try again."
							: "Something went wrong on our side. Try again in a moment.",
				);
				return;
			}
			goNext();
		} catch {
			setError("Could not reach the server. Check your connection and try again.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<SignInShell>
			<SignCard>
				<div className="brand">
					<BrandLogo src={logoUrl} height={32} />
				</div>
				<div>
					<h1>Sign in to the admin</h1>
					<p className="lede">Manage your pages, ebooks and enquiries.</p>
				</div>

				{error && <AdminNotice tone="danger">{error}</AdminNotice>}

				<AdminButton variant="primary" size="lg" block onClick={signInWithPasskey} disabled={busy}>
					{busy ? "Signing in…" : "Sign in with a passkey"}
				</AdminButton>
				<p className="passkey-hint">Use this if you've added this device under Settings.</p>

				<form
					className="pw-form"
					onSubmit={(e) => {
						e.preventDefault();
						signInWithPassword();
					}}
				>
					<AdminField label="Email" htmlFor="si-email" required>
						<AdminInput
							id="si-email"
							type="email"
							autoComplete="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>
					</AdminField>
					<AdminField label="Password" htmlFor="si-password" required>
						<AdminInput
							id="si-password"
							type="password"
							autoComplete="current-password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>
					</AdminField>
					<AdminButton type="submit" size="lg" block disabled={busy}>
						{busy ? "Signing in…" : "Sign in"}
					</AdminButton>
				</form>
			</SignCard>
		</SignInShell>
	);
}
