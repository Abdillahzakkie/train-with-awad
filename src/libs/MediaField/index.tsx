"use client";

import { useRef, useState } from "react";
import useSWR from "swr";
import Media from "@/components/Media";
import { fetcher } from "@/constants";
import { UPLOAD_ACCEPT } from "@/constants/media";
import { AdminButton, AdminField, AdminInput, AdminNotice } from "@/libs/adminUi";
import { uploadMedia } from "@/libs/uploadMedia";
import type { IStorageObject } from "@/types";
import { ActionsStyled, LibraryStyled, PreviewStyled } from "./styled";

interface IProps {
	id: string;
	label: string;
	value: string;
	onChange: (url: string) => void;
}

// One image-or-video slot: upload a file, choose one from the media library, or
// paste a link. The library opens in place rather than in a dialog, because the
// ebook form is already one.
export default function MediaField({ id, label, value, onChange }: IProps) {
	const [open, setOpen] = useState(false);
	const [percent, setPercent] = useState<number | null>(null);
	const [error, setError] = useState("");
	const fileRef = useRef<HTMLInputElement>(null);
	const {
		data,
		isLoading,
		error: listError,
		mutate,
	} = useSWR<{ items: IStorageObject[] }>(open ? "/api/admin/upload" : null, fetcher);
	const library = (data?.items ?? []).filter((item) => item.kind !== "file");

	async function onFile(file: File) {
		setError("");
		setPercent(0);
		try {
			onChange(await uploadMedia(file, setPercent));
			await mutate();
		} catch (e) {
			setError((e as Error).message);
		} finally {
			setPercent(null);
		}
	}

	return (
		<AdminField
			label={label}
			htmlFor={id}
			hint="An image or a video (MP4 or WebM). Leave it empty to show nothing."
		>
			{value && (
				<PreviewStyled>
					<Media src={value} alt="Current choice" />
				</PreviewStyled>
			)}
			<ActionsStyled>
				<AdminButton onClick={() => fileRef.current?.click()} disabled={percent !== null}>
					{percent === null ? "Upload" : `Uploading… ${percent}%`}
				</AdminButton>
				<AdminButton aria-expanded={open} onClick={() => setOpen((v) => !v)}>
					{open ? "Close library" : "Choose from media"}
				</AdminButton>
				{value && <AdminButton onClick={() => onChange("")}>Remove</AdminButton>}
			</ActionsStyled>
			<input
				ref={fileRef}
				type="file"
				accept={UPLOAD_ACCEPT}
				hidden
				aria-label={`Upload for ${label}`}
				onChange={(e) => {
					const file = e.target.files?.[0];
					e.target.value = ""; // Let the same file be chosen again after an error.
					if (file) onFile(file);
				}}
			/>
			{error && <AdminNotice tone="danger">{error}</AdminNotice>}

			{open &&
				(listError ? (
					<AdminNotice tone="danger">Couldn't load your media. Close the library and try again.</AdminNotice>
				) : isLoading ? (
					<AdminNotice tone="info">Loading your media…</AdminNotice>
				) : library.length === 0 ? (
					<AdminNotice tone="info">Nothing uploaded yet. Use Upload to add the first one.</AdminNotice>
				) : (
					<LibraryStyled>
						{library.map((item) => {
							const name = item.key.replace(/^uploads\/(\d+-)?/, "");
							return (
								<button
									key={item.key}
									type="button"
									aria-pressed={item.url === value}
									onClick={() => {
										onChange(item.url);
										setOpen(false);
									}}
								>
									<Media src={item.url} alt="" still />
									<span>{item.kind === "video" ? `Video: ${name}` : name}</span>
								</button>
							);
						})}
					</LibraryStyled>
				))}

			<AdminInput
				id={id}
				value={value}
				placeholder="Or paste a link"
				onChange={(e) => onChange(e.target.value)}
			/>
		</AdminField>
	);
}
