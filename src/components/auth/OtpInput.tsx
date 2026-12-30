import {
  useEffect,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";

interface OtpInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  onComplete?: (code: string) => void;
}

const OTP_LENGTH = 6;

export function OtpInput({
  value,
  onChange,
  disabled = false,
  hasError = false,
  onComplete,
}: OtpInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, idx) => value[idx] ?? "");

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const commitValue = (nextDigits: string[]) => {
    const joined = nextDigits.join("").slice(0, OTP_LENGTH);
    onChange(joined);
    if (joined.length === OTP_LENGTH && onComplete) {
      onComplete(joined);
    }
  };

  const handleChange = (index: number, raw: string) => {
    const numeric = raw.replace(/\D/g, "");
    if (!numeric) {
      const next = [...digits];
      next[index] = "";
      commitValue(next);
      return;
    }

    // Handle multi-character input (e.g. mobile autofill)
    if (numeric.length > 1) {
      const next = [...digits];
      for (let i = 0; i < numeric.length && index + i < OTP_LENGTH; i++) {
        next[index + i] = numeric[i];
      }
      commitValue(next);
      const nextFocus = Math.min(OTP_LENGTH - 1, index + numeric.length);
      focusBox(nextFocus);
      return;
    }

    const next = [...digits];
    next[index] = numeric;
    commitValue(next);
    if (index < OTP_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        commitValue(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        commitValue(next);
        focusBox(index - 1);
      }
      e.preventDefault();
      return;
    }

    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;

    const next = Array.from({ length: OTP_LENGTH }, (_, idx) => pasted[idx] ?? "");
    commitValue(next);
    focusBox(Math.min(OTP_LENGTH - 1, pasted.length));
  };

  return (
    <div
      className="flex items-center justify-between gap-2 sm:gap-3"
      role="group"
      aria-label="6-digit verification code"
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={OTP_LENGTH}
          value={digit}
          disabled={disabled}
          aria-label={`Digit ${idx + 1} of ${OTP_LENGTH}`}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.currentTarget.select()}
          className={`h-13 w-11 sm:h-14 sm:w-12 rounded-[12px] bg-[var(--pg-input-bg)] text-center text-lg font-semibold text-[var(--pg-text)] border transition-all duration-150 disabled:opacity-60 ${
            hasError
              ? "border-[#EF4444] focus:border-[#EF4444]"
              : digit
              ? "border-[#22D3EE] focus:border-[#2563EB]"
              : "border-[var(--pg-border-strong)] focus:border-[#2563EB]"
          }`}
        />
      ))}
    </div>
  );
}
