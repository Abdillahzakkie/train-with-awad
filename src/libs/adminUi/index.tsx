"use client";

import {
	type ComponentPropsWithoutRef,
	type ElementType,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import Select, { components, type OptionProps, type StylesConfig } from "react-select";
import {
	AdminButtonStyled,
	AdminInputStyled,
	AdminTextareaStyled,
	BadgeStyled,
	DialogStyled,
	EmptyStyled,
	FieldStyled,
	NoticeStyled,
	PageHeaderStyled,
	SaveBarStyled,
	type TAdminSize,
	type TAdminVariant,
	TabsStyled,
	ToggleRowStyled,
	type TTone,
} from "./styled";

export * from "./styled";

interface IAdminButtonProps extends ComponentPropsWithoutRef<"button"> {
	variant?: TAdminVariant;
	size?: TAdminSize;
	block?: boolean;
	as?: ElementType;
	// For a button that is a link.
	href?: string;
	target?: string;
	rel?: string;
}

export function AdminButton({ variant = "secondary", size = "md", block, type, as, ...rest }: IAdminButtonProps) {
	return (
		<AdminButtonStyled
			as={as}
			$variant={variant}
			$size={size}
			$block={block}
			type={as ? undefined : (type ?? "button")}
			{...rest}
		/>
	);
}

interface IPageHeaderProps {
	title: ReactNode;
	subtitle?: ReactNode;
	action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: IPageHeaderProps) {
	return (
		<PageHeaderStyled>
			<div>
				<h1>{title}</h1>
				{subtitle && <p>{subtitle}</p>}
			</div>
			{action && <div className="actions">{action}</div>}
		</PageHeaderStyled>
	);
}

interface IAdminFieldProps {
	label: ReactNode;
	htmlFor?: string;
	hint?: ReactNode;
	error?: ReactNode;
	required?: boolean;
	children: ReactNode;
}

export function AdminField({ label, htmlFor, hint, error, required, children }: IAdminFieldProps) {
	return (
		<FieldStyled>
			<label htmlFor={htmlFor}>
				{label}
				{required && (
					<span className="req" aria-hidden="true">
						*
					</span>
				)}
			</label>
			{children}
			{hint && <span className="hint">{hint}</span>}
			{error && (
				<span className="err" role="alert">
					{error}
				</span>
			)}
		</FieldStyled>
	);
}

export function AdminInput(props: ComponentPropsWithoutRef<"input">) {
	return <AdminInputStyled {...props} />;
}

export function AdminTextarea(props: ComponentPropsWithoutRef<"textarea">) {
	return <AdminTextareaStyled {...props} />;
}

export type TAdminOption = { value: string; label: string };

// react-select themed to the admin tokens (design/mockups 03-admin): a control
// that reads like an input with a chevron, and a white menu with a hover row and
// a ticked selection. Colours are token strings so adminTheme.ts stays the source
// of truth. Not searchable — these are short, known lists a non-technical person
// picks from, not a type-ahead.
const selectStyles: StylesConfig<TAdminOption, false> = {
	control: (base, state) => ({
		...base,
		minHeight: "var(--adm-ctl-h)",
		borderRadius: "var(--adm-r-sm)",
		borderColor: state.isFocused ? "var(--adm-accent)" : "var(--adm-line-2)",
		boxShadow: state.isFocused ? "var(--adm-focus)" : "none",
		backgroundColor: "var(--adm-surface)",
		fontSize: 16,
		"&:hover": { borderColor: state.isFocused ? "var(--adm-accent)" : "var(--adm-line-2)" },
	}),
	valueContainer: (base) => ({ ...base, padding: "2px 10px" }),
	singleValue: (base) => ({ ...base, color: "var(--adm-ink)" }),
	placeholder: (base) => ({ ...base, color: "var(--adm-ink-3)" }),
	input: (base) => ({ ...base, color: "var(--adm-ink)" }),
	indicatorSeparator: () => ({ display: "none" }),
	dropdownIndicator: (base) => ({ ...base, color: "var(--adm-ink-3)", padding: "0 10px" }),
	menu: (base) => ({
		...base,
		borderRadius: "var(--adm-r-sm)",
		border: "1px solid var(--adm-line)",
		boxShadow: "var(--adm-shadow)",
		backgroundColor: "var(--adm-surface)",
		overflow: "hidden",
		marginTop: 6,
	}),
	menuPortal: (base) => ({ ...base, zIndex: 80 }),
	menuList: (base) => ({ ...base, padding: 6 }),
	option: (base, state) => ({
		...base,
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		minHeight: 40,
		borderRadius: 8,
		fontSize: 15,
		fontWeight: state.isSelected ? 650 : 400,
		cursor: "pointer",
		color: state.isSelected ? "var(--adm-accent-strong)" : "var(--adm-ink-2)",
		backgroundColor: state.isSelected
			? "var(--adm-accent-wash)"
			: state.isFocused
				? "var(--adm-surface-2)"
				: "transparent",
		"&:active": {
			backgroundColor: state.isSelected ? "var(--adm-accent-wash)" : "var(--adm-surface-2)",
		},
	}),
};

function AdminSelectOption(props: OptionProps<TAdminOption, false>) {
	return (
		<components.Option {...props}>
			<span>{props.data.label}</span>
			{props.isSelected && <span aria-hidden="true">✓</span>}
		</components.Option>
	);
}

export function AdminSelect({
	value,
	onChange,
	options,
	id,
	ariaLabel,
	placeholder,
	disabled,
}: {
	value: string;
	onChange: (value: string) => void;
	options: TAdminOption[];
	id?: string;
	ariaLabel?: string;
	placeholder?: string;
	disabled?: boolean;
}) {
	const selected = options.find((o) => o.value === value) ?? null;
	return (
		<Select<TAdminOption>
			inputId={id}
			instanceId={id ?? ariaLabel}
			aria-label={ariaLabel}
			options={options}
			value={selected}
			onChange={(opt) => opt && onChange(opt.value)}
			isDisabled={disabled}
			isSearchable={false}
			placeholder={placeholder ?? "Select…"}
			styles={selectStyles}
			components={{ Option: AdminSelectOption }}
			// Fixed, not portalled: a menu outside the open dialog cannot be clicked.
			menuPosition="fixed"
			menuPlacement="auto"
		/>
	);
}

// Pick several from a long list by typing, with the same look as AdminSelect.
export function AdminMultiSelect({
	id,
	values,
	onChange,
	options,
	placeholder,
}: {
	id: string;
	values: string[];
	onChange: (values: string[]) => void;
	options: TAdminOption[];
	placeholder?: string;
}) {
	return (
		<Select<TAdminOption, true>
			isMulti
			inputId={id}
			instanceId={id}
			options={options}
			value={options.filter((option) => values.includes(option.value))}
			onChange={(picked) => onChange(picked.map((option) => option.value))}
			placeholder={placeholder}
			styles={selectStyles as unknown as StylesConfig<TAdminOption, true>}
			// Fixed, not portalled: a menu outside the open dialog cannot be clicked.
			menuPosition="fixed"
			menuPlacement="auto"
		/>
	);
}

interface IAdminTabsProps<T extends string> {
	label: string;
	value: T;
	options: { value: T; label: string; count?: number }[];
	onChange: (value: T) => void;
}

// A row of filters for the list below it, one on at a time.
export function AdminTabs<T extends string>({ label, value, options, onChange }: IAdminTabsProps<T>) {
	return (
		<TabsStyled aria-label={label}>
			{options.map((option) => (
				<button
					key={option.value}
					type="button"
					aria-pressed={option.value === value}
					onClick={() => onChange(option.value)}
				>
					{option.label}
					{option.count !== undefined && <span>{option.count}</span>}
				</button>
			))}
		</TabsStyled>
	);
}

interface IAdminSaveBarProps {
	dirty: boolean;
	saving: boolean;
	onSave: () => void;
	onDiscard: () => void;
}

// Stays at the bottom of the screen while a page has changes to save, so the
// button is in reach however far down the person has scrolled.
export function AdminSaveBar({ dirty, saving, onSave, onDiscard }: IAdminSaveBarProps) {
	if (!dirty) return null;
	return (
		<SaveBarStyled role="region" aria-label="Unsaved changes">
			<strong>You have unsaved changes</strong>
			<AdminButton onClick={onDiscard} disabled={saving}>
				Discard
			</AdminButton>
			<AdminButton variant="primary" onClick={onSave} disabled={saving}>
				{saving ? "Saving…" : "Save changes"}
			</AdminButton>
		</SaveBarStyled>
	);
}

interface IAdminBadgeProps {
	tone?: TTone;
	children: ReactNode;
}

export function AdminBadge({ tone = "idle", children }: IAdminBadgeProps) {
	return <BadgeStyled $tone={tone}>{children}</BadgeStyled>;
}

interface IAdminNoticeProps {
	tone?: TTone;
	children: ReactNode;
	onDismiss?: () => void;
}

export function AdminNotice({ tone = "info", children, onDismiss }: IAdminNoticeProps) {
	return (
		<NoticeStyled $tone={tone} role={tone === "danger" ? "alert" : "status"}>
			<span className="notice-body">{children}</span>
			{onDismiss && (
				<button type="button" className="notice-dismiss" aria-label="Dismiss" onClick={onDismiss}>
					×
				</button>
			)}
		</NoticeStyled>
	);
}

interface IAdminEmptyProps {
	title: ReactNode;
	description?: ReactNode;
	// The action that fills the empty state — pass an AdminButton.
	children?: ReactNode;
}

export function AdminEmpty({ title, description, children }: IAdminEmptyProps) {
	return (
		<EmptyStyled>
			<span className="eglyph" aria-hidden="true">
				<svg viewBox="0 0 24 24" fill="currentColor">
					<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H5V5h14v10z" />
				</svg>
			</span>
			<h2>{title}</h2>
			{description && <p>{description}</p>}
			{children && <div className="ebtn">{children}</div>}
		</EmptyStyled>
	);
}

interface IAdminToggleProps {
	checked: boolean;
	onChange: (next: boolean) => void;
	label?: ReactNode;
	// What the switch controls, when the visible label only gives its state.
	ariaLabel?: string;
	id?: string;
	disabled?: boolean;
}

export function AdminToggle({ checked, onChange, label, ariaLabel, id, disabled }: IAdminToggleProps) {
	return (
		<ToggleRowStyled>
			{label && <span className="tlabel">{label}</span>}
			<button
				type="button"
				className="switch"
				role="switch"
				id={id}
				aria-checked={checked}
				aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
				data-on={checked}
				disabled={disabled}
				onClick={() => onChange(!checked)}
			/>
		</ToggleRowStyled>
	);
}

interface IAdminModalProps {
	open: boolean;
	title: ReactNode;
	children?: ReactNode;
	confirmLabel: string;
	cancelLabel?: string;
	onConfirm: () => void;
	onCancel: () => void;
	danger?: boolean;
	busy?: boolean;
	// A short question gets the narrow box; a form or a record gets the wide one.
	small?: boolean;
	// Typed changes that closing would lose: closing asks first.
	dirty?: boolean;
	error?: string;
	// Set when the person may look but not act; only the close button shows.
	readOnly?: boolean;
}

export function AdminModal({ open, ...rest }: IAdminModalProps) {
	return open ? <OpenModal {...rest} /> : null;
}

// The browser's own modal dialog: it holds focus inside, blocks the page behind,
// and gives focus back to the button that opened it.
function OpenModal({
	title,
	children,
	confirmLabel,
	cancelLabel = "Cancel",
	onConfirm,
	onCancel,
	danger,
	busy,
	small,
	dirty,
	error,
	readOnly,
}: Omit<IAdminModalProps, "open">) {
	const titleId = useId();
	const ref = useRef<HTMLDialogElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const [asking, setAsking] = useState(false);

	useEffect(() => {
		const dialog = ref.current;
		dialog?.showModal();
		// The title, not the first field: a phone would open its keyboard over the form.
		titleRef.current?.focus();
		return () => dialog?.close();
	}, []);

	const close = () => {
		if (busy) return;
		if (dirty && !asking) setAsking(true);
		else onCancel();
	};

	return (
		<DialogStyled
			ref={ref}
			$small={small}
			aria-labelledby={titleId}
			onCancel={(e) => {
				// A file picker inside the dialog also fires "cancel"; that one is not ours.
				if (e.target !== ref.current) return;
				e.preventDefault();
				close();
			}}
			onMouseDown={(e) => e.target === ref.current && close()}
		>
			<form
				noValidate
				onSubmit={(e) => {
					e.preventDefault();
					if (!busy && !readOnly) onConfirm();
				}}
			>
				<header>
					<h2 id={titleId} ref={titleRef} tabIndex={-1}>
						{title}
					</h2>
					<button type="button" className="close" aria-label="Close" onClick={close}>
						×
					</button>
				</header>
				<div className="dialog-body">{children}</div>
				<footer>
					{error && !asking && <AdminNotice tone="danger">{error}</AdminNotice>}
					{asking ? (
						<div className="dialog-actions" role="alert">
							<span>Close without saving?</span>
							<AdminButton onClick={() => setAsking(false)}>Keep editing</AdminButton>
							<AdminButton variant="danger" onClick={onCancel}>
								Discard changes
							</AdminButton>
						</div>
					) : (
						<div className="dialog-actions">
							<AdminButton onClick={close}>{readOnly ? "Close" : cancelLabel}</AdminButton>
							{!readOnly && (
								<AdminButton variant={danger ? "danger" : "primary"} type="submit" disabled={busy}>
									{busy ? "Working…" : confirmLabel}
								</AdminButton>
							)}
						</div>
					)}
				</footer>
			</form>
		</DialogStyled>
	);
}
