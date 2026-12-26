"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { can, type TPermissions, type TResource } from "@/constants/iam";
import { ToastStyled } from "@/libs/adminUi/styled";

type TToastTone = "ok" | "danger";

interface IAdminContext {
	email: string;
	canView: (resource: TResource) => boolean;
	// Whether to offer editing at all; the server enforces access regardless.
	canEdit: (resource: TResource) => boolean;
	toast: (message: string, tone?: TToastTone) => void;
}

const AdminContext = createContext<IAdminContext | null>(null);

export function useAdmin(): IAdminContext {
	const value = useContext(AdminContext);
	if (!value) throw new Error("useAdmin needs the admin shell around it.");
	return value;
}

// Who is signed in, what they may change, and the one message shown after an
// action. Wraps every signed-in admin page.
export function AdminProvider({ email, perms, children }: { email: string; perms: TPermissions; children: ReactNode }) {
	const [message, setMessage] = useState<{ text: string; tone: TToastTone } | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);

	const toast = useCallback((text: string, tone: TToastTone = "ok") => {
		clearTimeout(timer.current);
		setMessage({ text, tone });
		timer.current = setTimeout(() => setMessage(null), tone === "danger" ? 9000 : 4500);
	}, []);

	const value = useMemo<IAdminContext>(
		() => ({
			email,
			canView: (resource) => can(perms, resource, "read"),
			canEdit: (resource) => can(perms, resource, "full"),
			toast,
		}),
		[email, perms, toast],
	);

	return (
		<AdminContext.Provider value={value}>
			{children}
			<ToastStyled role="status" aria-live="polite">
				{message && (
					<div data-tone={message.tone}>
						<span>{message.text}</span>
						<button type="button" aria-label="Dismiss" onClick={() => setMessage(null)}>
							×
						</button>
					</div>
				)}
			</ToastStyled>
		</AdminContext.Provider>
	);
}

/** Ask before leaving the page while there are changes that are not saved. */
export function useUnsavedWarning(dirty: boolean) {
	useEffect(() => {
		if (!dirty) return;
		const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
		// shortcut: catches links, not the browser's back button; upgrade when the
		// router offers a way to block navigation.
		const onClick = (e: MouseEvent) => {
			const link = (e.target as Element).closest?.("a[href]");
			if (!link || link.getAttribute("target") === "_blank") return;
			if (!window.confirm("Leave without saving? Your changes will be lost.")) {
				e.preventDefault();
				e.stopPropagation();
			}
		};
		window.addEventListener("beforeunload", onUnload);
		document.addEventListener("click", onClick, true);
		return () => {
			window.removeEventListener("beforeunload", onUnload);
			document.removeEventListener("click", onClick, true);
		};
	}, [dirty]);
}
