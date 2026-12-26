"use client";

import { type DragEvent, useRef, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import useSWR from "swr";
import Media from "@/components/Media";
import { api, fetcher } from "@/constants";
import { UPLOAD_ACCEPT } from "@/constants/media";
import { useAdmin } from "@/libs/adminContext";
import { AdminButton, AdminEmpty, AdminModal, AdminNotice, AdminTabs, PageHeader } from "@/libs/adminUi";
import { uploadMedia } from "@/libs/uploadMedia";
import type { IStorageObject } from "@/types";
import { DropStyled, MediaGridStyled } from "./styled";

type TFilter = "all" | "image" | "video";

// The stored key is `uploads/<timestamp>-<name>`; show the original name.
function fileName(key: string): string {
	return key.replace(/^uploads\//, "").replace(/^\d+-/, "");
}

function fileSize(bytes: number): string {
	return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function AdminMediaWrapper() {
	const {
		data,
		isLoading,
		error: loadError,
		mutate,
	} = useSWR<{ items: IStorageObject[] }>("/api/admin/upload", fetcher);
	const { canEdit, toast } = useAdmin();
	const editable = canEdit("media");
	const media = (data?.items ?? []).filter((item) => item.kind !== "file");

	const fileRef = useRef<HTMLInputElement>(null);
	const [filter, setFilter] = useState<TFilter>("all");
	const [progress, setProgress] = useState("");
	const [errors, setErrors] = useState<string[]>([]);
	const [over, setOver] = useState(false);
	const [removing, setRemoving] = useState<IStorageObject | null>(null);

	const shown = media.filter((item) => filter === "all" || item.kind === filter);
	const count = (kind: TFilter) => media.filter((item) => item.kind === kind).length;

	const upload = async (files: File[]) => {
		if (!files.length || progress) return;
		const failed: string[] = [];
		setErrors([]);
		for (const [i, file] of files.entries()) {
			const which = files.length > 1 ? ` ${i + 1} of ${files.length}` : "";
			setProgress(`Uploading${which}…`);
			try {
				await uploadMedia(file, (percent) => setProgress(`Uploading${which}… ${percent}%`));
			} catch (e) {
				// One bad file does not stop the rest.
				failed.push(`${file.name}: ${(e as Error).message}`);
			}
		}
		await mutate().catch(() => undefined);
		setProgress("");
		setErrors(failed);
		const done = files.length - failed.length;
		if (done) toast(done === 1 ? "Uploaded." : `${done} files uploaded.`);
	};

	const copyLink = async (item: IStorageObject) => {
		try {
			await navigator.clipboard.writeText(item.url);
			toast("Link copied.");
		} catch {
			toast("Couldn't copy the link.", "danger");
		}
	};

	const confirmRemove = async () => {
		if (!removing) return;
		setRemoving(null);
		try {
			await api().delete("/api/admin/upload", { data: { key: removing.key } });
			await mutate();
			toast("Deleted.");
		} catch {
			toast("Couldn't delete that file. Try again.", "danger");
		}
	};

	const onDrop = (e: DragEvent) => {
		e.preventDefault();
		setOver(false);
		upload([...e.dataTransfer.files]);
	};

	return (
		<>
			<PageHeader
				title="Images & videos"
				subtitle="Everything you've uploaded. To use one, open the page or ebook you want it on and choose it there."
			/>

			{editable && (
				<DropStyled
					data-over={over}
					onDragOver={(e) => {
						e.preventDefault();
						setOver(true);
					}}
					onDragLeave={() => setOver(false)}
					onDrop={onDrop}
				>
					<AdminButton variant="primary" onClick={() => fileRef.current?.click()} disabled={progress !== ""}>
						{progress || "Upload files"}
					</AdminButton>
					<p>Or drop them here. Images, and MP4 or WebM videos up to 100 MB each.</p>
					<input
						ref={fileRef}
						type="file"
						accept={UPLOAD_ACCEPT}
						multiple
						hidden
						onChange={(e) => {
							const files = [...(e.target.files ?? [])];
							e.target.value = ""; // Let the same file be chosen again after an error.
							upload(files);
						}}
					/>
				</DropStyled>
			)}

			{errors.map((message) => (
				<AdminNotice key={message} tone="danger">
					{message}
				</AdminNotice>
			))}

			{media.length > 0 && (
				<AdminTabs<TFilter>
					label="What to show"
					value={filter}
					onChange={setFilter}
					options={[
						{ value: "all", label: "All", count: media.length },
						{ value: "image", label: "Images", count: count("image") },
						{ value: "video", label: "Videos", count: count("video") },
					]}
				/>
			)}

			{loadError ? (
				<AdminNotice tone="danger">Couldn't load your files. Refresh the page to try again.</AdminNotice>
			) : isLoading ? (
				<AdminNotice tone="info">Loading your files…</AdminNotice>
			) : shown.length === 0 ? (
				<AdminEmpty
					title={media.length ? "None of these yet" : "Nothing uploaded yet"}
					description="The images and videos you upload appear here."
				/>
			) : (
				<MediaGridStyled>
					{shown.map((item) => {
						const name = fileName(item.key);
						return (
							<li key={item.key}>
								<Media src={item.url} alt={name} />
								<span className="name" title={name}>
									{name}
								</span>
								<span className="size">
									{item.kind === "video" ? "Video" : "Image"} · {fileSize(item.size)}
								</span>
								<div className="actions">
									<AdminButton aria-label={`Copy the link to ${name}`} onClick={() => copyLink(item)}>
										Copy link
									</AdminButton>
									{editable && (
										<AdminButton
											size="icon"
											aria-label={`Delete ${name}`}
											title="Delete"
											onClick={() => setRemoving(item)}
										>
											<FiTrash2 aria-hidden="true" />
										</AdminButton>
									)}
								</div>
							</li>
						);
					})}
				</MediaGridStyled>
			)}

			<AdminModal
				open={removing !== null}
				small
				title="Delete this file?"
				confirmLabel="Delete"
				cancelLabel="Keep it"
				danger
				onConfirm={confirmRemove}
				onCancel={() => setRemoving(null)}
			>
				{removing && (
					<p>
						“{fileName(removing.key)}” will be removed. Any page using it shows a gap until you choose
						another. You can't undo this.
					</p>
				)}
			</AdminModal>
		</>
	);
}
