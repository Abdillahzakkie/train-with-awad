"use client";

import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { type DragEvent, useRef, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import useSWR, { useSWRConfig } from "swr";
import Media from "@/components/Media";
import { api, fetcher } from "@/constants";
import { mediaName, OLD_MEDIA_FOLDER, UPLOAD_ACCEPT } from "@/constants/media";
import { useAdmin } from "@/libs/adminContext";
import {
	AdminButton,
	AdminEmpty,
	AdminField,
	AdminInput,
	AdminModal,
	AdminNotice,
	AdminTabs,
	PageHeader,
} from "@/libs/adminUi";
import { uploadMedia } from "@/libs/uploadMedia";
import type { IStorageObject } from "@/types";
import { DropStyled, MediaGridStyled } from "./styled";

type TFilter = "all" | "image" | "video";

/** Splits "gym.jpg" into the part a person renames and the ending that must stay. */
function splitName(key: string): { stem: string; ending: string } {
	const name = mediaName(key);
	const dot = name.lastIndexOf(".");
	return dot > 0 ? { stem: name.slice(0, dot), ending: name.slice(dot) } : { stem: name, ending: "" };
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
	const { mutate: setCached } = useSWRConfig();
	const router = useRouter();
	const { canEdit, toast } = useAdmin();
	const editable = canEdit("media");
	const media = (data?.items ?? []).filter((item) => item.kind !== "file");

	const fileRef = useRef<HTMLInputElement>(null);
	const [filter, setFilter] = useState<TFilter>("all");
	const [progress, setProgress] = useState("");
	const [errors, setErrors] = useState<string[]>([]);
	const [over, setOver] = useState(false);
	const [removing, setRemoving] = useState<IStorageObject | null>(null);
	const [renaming, setRenaming] = useState<{ item: IStorageObject; name: string } | null>(null);
	const [renameError, setRenameError] = useState("");
	const [busy, setBusy] = useState(false);
	const [moving, setMoving] = useState("");
	const old = (data?.items ?? []).filter((item) => item.key.startsWith(`${OLD_MEDIA_FOLDER}/`));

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

	// Renames or moves one file. It is swapped in place because storage can take a
	// few seconds to list the new key.
	const patch = async (item: IStorageObject, change: { name?: string }) => {
		const { data: moved } = await api().patch<{ key: string; url: string }>("/api/admin/upload", {
			key: item.key,
			...change,
		});
		await mutate(
			(prev) => prev && { items: prev.items.map((it) => (it.key === item.key ? { ...it, ...moved } : it)) },
			{ revalidate: false },
		);
	};

	// Loaded copies still hold the old link; drop them so no form saves it back.
	const forgetOldLinks = async () => {
		await Promise.all(
			["/api/admin/ebooks", "/api/admin/settings"].map((key) => setCached(key, undefined, { revalidate: false })),
		);
		router.refresh();
	};

	const moveOld = async () => {
		const failed: string[] = [];
		setErrors([]);
		// One at a time: each move rewrites the same saved pages.
		for (const [i, item] of old.entries()) {
			setMoving(`Moving ${i + 1} of ${old.length}…`);
			try {
				await patch(item, {});
			} catch {
				failed.push(
					`${mediaName(item.key)} wasn't fully moved. It still works on your site. Try again in a moment.`,
				);
			}
		}
		await forgetOldLinks();
		setMoving("");
		setErrors(failed);
		if (failed.length < old.length) toast("Moved. Everywhere they're used on your site still works.");
	};

	const saveName = async () => {
		if (!renaming) return;
		const { item } = renaming;
		const name = renaming.name.trim();
		if (name === splitName(item.key).stem) {
			setRenaming(null);
			return;
		}
		setBusy(true);
		setRenameError("");
		try {
			await patch(item, { name });
			await forgetOldLinks();
			setRenaming(null);
			toast("Renamed. Everywhere it's used on your site still works.");
		} catch (e) {
			setRenameError(
				(isAxiosError(e) && e.response?.status === 400 && e.response.data?.error) ||
					"That didn't work, and nothing was changed. Try again in a moment.",
			);
		} finally {
			setBusy(false);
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
				title="Media"
				subtitle="The images and videos you've uploaded. To use one, open the page or ebook you want it on and choose it there."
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

			{editable && old.length > 0 && (
				<AdminNotice tone="info">
					<p>
						{old.length === 1 ? "1 file is" : `${old.length} files are`} still in the old “
						{OLD_MEDIA_FOLDER}” folder. Moving {old.length === 1 ? "it" : "them"} updates every page on your
						site. Links you've shared elsewhere will stop working.
					</p>
					<AdminButton onClick={moveOld} disabled={moving !== "" || progress !== ""}>
						{moving || "Move files"}
					</AdminButton>
				</AdminNotice>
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
						const name = mediaName(item.key);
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
											aria-label={`Rename ${name}`}
											title="Rename"
											onClick={() => {
												setRenameError("");
												setRenaming({ item, name: splitName(item.key).stem });
											}}
										>
											<FiEdit2 aria-hidden="true" />
										</AdminButton>
									)}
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
				open={renaming !== null}
				small
				title="Rename this file"
				confirmLabel="Rename"
				onConfirm={saveName}
				onCancel={() => setRenaming(null)}
				busy={busy}
				dirty={renaming !== null && renaming.name !== splitName(renaming.item.key).stem}
				error={renameError}
			>
				{renaming && (
					<AdminField
						label="Name"
						htmlFor="media-name"
						hint={`English letters and numbers. Spaces become underscores, and it stays a ${splitName(renaming.item.key).ending || "file"} file. Links you've shared outside your site will stop working.`}
					>
						<AdminInput
							id="media-name"
							value={renaming.name}
							maxLength={100}
							onChange={(e) => setRenaming({ ...renaming, name: e.target.value })}
						/>
					</AdminField>
				)}
			</AdminModal>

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
						“{mediaName(removing.key)}” will be removed. Any page using it shows a gap until you choose
						another. You can't undo this.
					</p>
				)}
			</AdminModal>
		</>
	);
}
