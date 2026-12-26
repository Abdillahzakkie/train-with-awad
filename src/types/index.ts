// Shared types, re-exported from one barrel so the client and server import
// from `@/types` rather than reaching into the server validators directly.

import type { TMediaKind } from "@/constants/media";

export type { TLeadDoc } from "@/server/models/Lead";
export type { TApplication } from "@/server/validators/lead";

// A transactional email the server sends through the email service.
export interface IEmailMessage {
	to: string;
	subject: string;
	text: string;
}

// The editable-content contract. A page is an ordered list of sections; a
// section is a typed block whose `fields` hold the editable text. Reordering
// sections or flipping `visible` changes what renders and where, so an admin can
// edit both the text and its position without a code change. `fields` is
// free-form because each `type` (hero, steps, priceCard, ...) owns its own
// shape; the renderer and editor read it by type.
export interface ISiteSection {
	id: string;
	type: string;
	order: number;
	visible: boolean;
	fields: Record<string, unknown>;
}

export interface ISitePage {
	slug: string;
	metaTitle: string;
	metaDescription: string;
	sections: ISiteSection[];
}

export interface SiteContentData {
	pages: Record<string, ISitePage>;
}

// One coaching package on the online coaching page. The application form offers
// the same list.
export interface IPackage {
	name: string;
	price: string;
	note: string;
	ctaLabel: string;
}

// One stored media file, as GET /api/admin/upload lists it.
export interface IStorageObject {
	key: string;
	url: string;
	size: number;
	lastModified: string;
	kind: TMediaKind;
}

// How the browser sends one file straight to storage: a form POST when `fields`
// is set (ImageKit), otherwise a PUT of the file itself (S3).
export interface IUploadTicket {
	url: string;
	publicUrl: string;
	fields?: Record<string, string>;
}
