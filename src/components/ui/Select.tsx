"use client";

import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ChangeEvent, OptionHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/utils";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  containerClassName?: string;
}

interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

function extractOptions(children: ReactNode): SelectOption[] {
  const options: SelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<OptionHTMLAttributes<HTMLOptionElement>>(child)) return;
    if (child.type === Fragment) {
      options.push(...extractOptions((child.props as { children?: ReactNode }).children));
      return;
    }
    if (child.type === "option") {
      const val =
        child.props.value !== undefined
          ? String(child.props.value)
          : String(child.props.children ?? "");
      options.push({
        value: val,
        label: child.props.children,
        disabled: child.props.disabled,
      });
    }
  });
  return options;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    error,
    className,
    containerClassName,
    children,
    id,
    value,
    defaultValue,
    disabled,
    onChange,
    onBlur,
    "aria-label": ariaLabel,
    ...props
  },
  forwardedRef
) {
  const options = useMemo(() => extractOptions(children), [children]);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(() =>
    defaultValue !== undefined ? String(defaultValue) : (options[0]?.value ?? "")
  );
  const [isOpen, setIsOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLSelectElement | null>(null);

  const currentValue = isControlled ? String(value) : internalValue;
  const selectedOption =
    options.find((opt) => opt.value === currentValue) ?? options[0];

  useEffect(() => {
    if (!isControlled && selectRef.current) {
      setInternalValue(selectRef.current.value);
    }
  }, [isControlled, options]);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const setRefs = (node: HTMLSelectElement | null) => {
    selectRef.current = node;
    if (typeof forwardedRef === "function") {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  const handleSelectOption = (optionValue: string) => {
    const el = selectRef.current;
    if (el) {
      el.value = optionValue;
      const syntheticEvent = {
        target: el,
        currentTarget: el,
      } as ChangeEvent<HTMLSelectElement>;
      onChange?.(syntheticEvent);
    }
    if (!isControlled) {
      setInternalValue(optionValue);
    }
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className={cn("relative w-full", containerClassName)}>
      <select
        ref={setRefs}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        onChange={onChange}
        onBlur={onBlur}
        aria-hidden="true"
        tabIndex={-1}
        className="sr-only"
        {...props}
      >
        {children}
      </select>

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          if (!disabled) setIsOpen((open) => !open);
        }}
        className={cn(
          "flex h-[44px] w-full items-center justify-between gap-2 rounded-[8px] border border-line-strong bg-white px-3.5 text-left font-sans text-[14px] leading-[20px] text-ink",
          "outline-none transition-colors duration-150",
          "hover:border-ink-muted focus:border-brand focus:ring-2 focus:ring-brand/20",
          "disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-soft disabled:text-ink-muted",
          error &&
            "border-status-danger focus:border-status-danger focus:ring-status-danger/20",
          className
        )}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <span
          className={cn(
            "material-symbols-outlined shrink-0 text-[18px] text-ink-muted transition-transform duration-200",
            isOpen && "rotate-180"
          )}
          aria-hidden="true"
        >
          keyboard_arrow_down
        </span>
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          data-ui-motion="popover"
          className="absolute left-0 top-[calc(100%+6px)] z-[110] max-h-[260px] w-full min-w-[140px] overflow-y-auto rounded-[10px] border border-line bg-white p-1 shadow-md"
        >
          {options.map((option) => {
            const selected = option.value === currentValue;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                disabled={option.disabled}
                aria-selected={selected}
                onClick={() => {
                  if (!option.disabled) handleSelectOption(option.value);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-[7px] px-3 py-2 text-left font-sans text-[14px] leading-[20px] transition-colors",
                  selected
                    ? "bg-brand-soft font-semibold text-brand-strong"
                    : "font-normal text-ink-secondary hover:bg-surface-bg hover:text-ink",
                  option.disabled && "cursor-not-allowed opacity-50"
                )}
              >
                <span className="truncate">{option.label}</span>
                {selected && (
                  <span className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p className="mt-1 font-sans text-[12px] leading-[16px] text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
});
