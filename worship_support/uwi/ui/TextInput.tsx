"use client";

import { forwardRef, useEffect, useId } from "react";

import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  labelHidden?: boolean;
  placeholder?: string;
  maxLength?: number;
  error?: string | null;
  hint?: string;
  code?: boolean;
  search?: boolean;
  multiline?: boolean;
  type?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  required?: boolean;
  onEnter?: () => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  name?: string;
  autoComplete?: string;
  role?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
  ariaActiveDescendant?: string;
  ariaAutoComplete?: "list";
};

const TextInput = forwardRef<HTMLInputElement, Props>(function TextInput(
  {
    value,
    onChange,
    label,
    labelHidden,
    placeholder,
    maxLength,
    error,
    hint,
    code,
    search,
    multiline,
    type = "text",
    autoFocus,
    disabled,
    required,
    onEnter,
    onKeyDown,
    name,
    autoComplete,
    role,
    ariaExpanded,
    ariaControls,
    ariaActiveDescendant,
    ariaAutoComplete,
  },
  ref,
) {
  const id = useId();
  const messageId = `${id}-message`;

  useEffect(() => {
    if (!error) return;
    const field = document.getElementById(id);
    if (field && document.activeElement !== field) field.focus();
  }, [error, id]);
  const field = cx(
    "w-full rounded-sm border bg-canvas px-3 text-body leading-5 text-fg shadow-inset transition-[border-color,box-shadow] duration-(--motion-duration-micro) placeholder:text-fg-muted focus-visible:outline-none focus:ring-1 focus:ring-inset",
    error ? "border-line-danger focus:ring-line-danger" : "border-line focus:border-line-accent focus:ring-line-accent",
    disabled && "cursor-not-allowed border-line-disabled bg-disabled text-fg-disabled",
  );
  return (
    <div>
      {label ? (
        <label htmlFor={id} className={cx("mb-1 block text-body-strong", disabled ? "text-fg-disabled" : "text-fg", labelHidden && "sr-only")}>
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-1">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {multiline ? (
        <textarea
          id={id}
          name={name}
          value={value}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          placeholder={placeholder}
          rows={4}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cx(field, "min-h-control resize-y py-3")}
        />
      ) : (
        <span className="relative block">
          {search ? <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-fg-muted" /> : null}
          <input
            ref={ref}
            id={id}
            name={name}
            value={value}
            type={type}
            role={role}
            autoFocus={autoFocus}
            disabled={disabled}
            required={required}
            maxLength={maxLength}
            placeholder={placeholder}
            inputMode={code ? "numeric" : undefined}
            autoComplete={autoComplete ?? (code ? "one-time-code" : "off")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || hint ? messageId : undefined}
            aria-expanded={ariaExpanded}
            aria-controls={ariaControls}
            aria-activedescendant={ariaActiveDescendant}
            aria-autocomplete={ariaAutoComplete}
            onChange={(event) => onChange(code ? event.target.value.replace(/\D/g, "").slice(0, 6) : event.target.value)}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              if (event.key === "Enter" && onEnter && !event.nativeEvent.isComposing) {
                event.preventDefault();
                onEnter();
              }
            }}
            className={cx(field, "min-h-control", search && "pl-8", code && "text-center text-title-medium tracking-widest")}
          />
        </span>
      )}
      {error ? (
        <p id={messageId} className="mt-1 flex items-start gap-1 text-caption leading-4 font-semibold text-fg-danger">
          <Icon name="alert" size={12} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className={cx("mt-1 text-caption", disabled ? "text-fg-disabled" : "text-fg-muted")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default TextInput;
