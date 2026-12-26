"use client";

import { type ChangeEvent, useRef, useState } from "react";
import useSWR from "swr";
import Media from "@/components/Media";
import { api, fetcher } from "@/constants";
import { UPLOAD_ACCEPT } from "@/constants/media";
import { AdminButton, AdminEmpty, AdminGridStyled, AdminModal, AdminNotice, PageHeader } from "@/libs/adminUi";
import { uploadMedia } from "@/libs/uploadMedia";
import type { IStorageObject } from "@/types";
import { MediaTileStyled } from "./styled";

// The stored key is `uploads/<timestamp>-<name>`; show the original name.
function fileName(key: string): string {
	return key.replace(/^uploads\//, "").replace(/^\d+-/, "");
}

export default function AdminMediaWrapper() {
	const { data, isLoading, mutate } = useSWR<{ items: IStorageObject[] }>("/api/admin/upload", fetcher);
	const media = (data?.items ?? []).filter((item) => item.kind !== "file");

	const fileRef = useRef<HTMLInputElement>(null);
	const [percent, setPercent] = useState<number | null>(null);
	const uploading = percent !== null;
	const [error, setError] = useState("");
	const [copied, setCopied] = useState<string | null>(null);
	const [removing, setRemoving] = useState<IStorageObject | null>(null);
	const [busy, setBusy] = useState(false);

	const pickFile = () => fileRef.current?.click();

	const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = ""; // Let the same file be chosen again after an error.
		if (!file) return;
		setError("");
		setPercent(0);
		try {
			await uploadMedia(file, setPercent);
			await mutate();
		} catch (e) {
			setError((e as Error).message);
		} finally {
			setPercent(null);
		}
	};

	const copyLink = async (item: IStorageObject) => {
		try {
			await navigator.clipboard.writeText(item.url);
			setCopied(item.key);
			setTimeout(() => setCopied((current) => (current === item.key ? null : current)), 2000);
		} catch {
			setError("Couldn't copy the link. Open it and copy its address instead.");
		}
	};

	const confirmRemove = async () => {
		if (!removing) return;
		setBusy(true);
		try {
			await api().delete("/api/admin/upload", { data: { key: removing.key } });
			await mutate();
			setRemoving(null);
		} catch {
			setError("Couldn't delete that file. Try again.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<>
			<PageHeader
				title="Media"
				subtitle="Images and videos you can use across the site. Videos: MP4 or WebM, up to 100 MB."
				action={
					<AdminButton variant="primary" onClick={pickFile} disabled={uploading}>
						{uploading ? `Uploading… ${percent}%` : "Upload"}
					</AdminButton>
				}
			/>

			<input ref={fileRef} type="file" accept={UPLOAD_ACCEPT} hidden onChange={onFile} />

			{error && (
				<AdminNotice tone="danger" onDismiss={() => setError("")}>
					{error}
				</AdminNotice>
			)}

			{isLoading ? (
				<AdminNotice tone="info">Loading media…</AdminNotice>
			) : media.length === 0 ? (
				<AdminEmpty title="No media yet" description="Upload one to use it on the site.">
					<AdminButton variant="primary" onClick={pickFile} disabled={uploading}>
						{uploading ? `Uploading… ${percent}%` : "Upload"}
					</AdminButton>
				</AdminEmpty>
			) : (
				<AdminGridStyled $cols={3}>
					{media.map((item) => (
						<MediaTileStyled key={item.key}>
							<Media src={item.url} alt={fileName(item.key)} />
							<span className="name" title={fileName(item.key)}>
								{fileName(item.key)}
							</span>
							<div className="actions">
								<AdminButton variant="secondary" onClick={() => copyLink(item)}>
									{copied === item.key ? "Copied" : "Copy link"}
								</AdminButton>
								<AdminButton variant="danger" onClick={() => setRemoving(item)}>
									Delete
								</AdminButton>
							</div>
						</MediaTileStyled>
					))}
				</AdminGridStyled>
			)}

			<AdminModal
				open={removing !== null}
				title="Delete this file?"
				confirmLabel="Delete"
				cancelLabel="Keep"
				danger
				busy={busy}
				onConfirm={confirmRemove}
				onCancel={() => setRemoving(null)}
			>
				{removing &&
					`“${fileName(removing.key)}” will be removed. Any page using it shows a gap until you replace it.`}
			</AdminModal>
		</>
	);
}
