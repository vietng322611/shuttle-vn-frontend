"use client";

import { useState, type ComponentPropsWithRef, type ReactNode } from "react";
import styles from "@/app/(auth)/auth.module.css";

interface AuthFieldProps extends ComponentPropsWithRef<"input"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  action?: ReactNode;
}

export function AuthField({
  id, label, error, hint, action, type, disabled, ...inputProps
}: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const actionLabel = showPassword ? "Ẩn" : "Hiện";

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.fieldRow}>
        <div className={styles.fieldControl}>
          <input
            {...inputProps}
            id={id}
            type={isPassword && showPassword ? "text" : type}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          />
          {isPassword && (
            <button
              type="button"
              className={styles.passwordToggle}
              aria-label={`${actionLabel} ${label.toLocaleLowerCase("vi")}`}
              aria-controls={id}
              disabled={disabled}
              onClick={() => setShowPassword((shown) => !shown)}
            >
              {actionLabel}
            </button>
          )}
        </div>
        {action && <div className={styles.fieldAction}>{action}</div>}
      </div>
      {hint && <p id={hintId} className={styles.hint}>{hint}</p>}
      {error && <p id={errorId} className={styles.fieldError}>{error}</p>}
    </div>
  );
}
