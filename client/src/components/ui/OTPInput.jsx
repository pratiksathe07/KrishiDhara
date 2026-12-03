import { useRef, useEffect } from "react";

const EMPTY_OTP = ["", "", "", "", "", ""];

const isCompleteOtp = (digits) =>
  digits.length === 6 && digits.every((d) => /^\d$/.test(d));

/**
 * 6-box OTP input with automatic focus advancement, paste support, Enter submit,
 * and automatic completion callback when all 6 digits are entered.
 *
 * @param {Object} props
 * @param {string[]} props.value - Array of 6 single-digit strings
 * @param {Function} props.onChange - Called with new value array
 * @param {Function} [props.onComplete] - Called with 6-digit string once all boxes are filled
 * @param {Function} [props.onEnter] - Called with current OTP string when Enter is pressed
 * @param {boolean} [props.autoFocus] - Focus first digit box on mount
 * @param {boolean} props.disabled
 * @param {boolean} props.error
 */
const OTPInput = ({
  value = EMPTY_OTP,
  onChange,
  onComplete,
  onEnter,
  autoFocus = false,
  disabled = false,
  error = false,
}) => {
  const refs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];
  const prevDisabledRef = useRef(disabled);

  // Focus first box on mount if requested
  useEffect(() => {
    if (autoFocus && !disabled) {
      refs[0].current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus]);

  // After a failed verification re-enables inputs, restore focus so user can re-enter easily
  useEffect(() => {
    if (prevDisabledRef.current && !disabled && error) {
      let focusIdx = 5;
      for (let i = 5; i >= 0; i--) {
        if (value[i]) {
          focusIdx = i;
          break;
        }
      }
      refs[focusIdx].current?.focus();
    }
    prevDisabledRef.current = disabled;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, error]);

  const handleKeyDown = (e, index) => {
    if (disabled) return;

    if (e.key === "Enter") {
      e.preventDefault();
      onEnter?.(value.join(""));
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...value];
      if (next[index]) {
        next[index] = "";
        onChange(next);
      } else if (index > 0) {
        next[index - 1] = "";
        onChange(next);
        refs[index - 1].current?.focus();
      }
    } else if (e.key === "Delete") {
      e.preventDefault();
      if (value[index]) {
        const next = [...value];
        next[index] = "";
        onChange(next);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      refs[index - 1].current?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      refs[index + 1].current?.focus();
    }
  };

  const applyMultiDigits = (rawDigits, index) => {
    const chunk = rawDigits.slice(0, 6);
    if (!chunk) return;

    const start = chunk.length > 6 - index ? 0 : index;
    const next = start === 0 ? [...EMPTY_OTP] : [...value];
    for (let i = 0; i < chunk.length && start + i < 6; i++) {
      next[start + i] = chunk[i];
    }

    onChange(next);

    const complete = isCompleteOtp(next);
    const focusIdx = complete ? 5 : Math.min(start + chunk.length, 5);
    refs[focusIdx].current?.focus();

    if (complete) {
      onComplete?.(next.join(""));
    }
  };

  const handleChange = (e, index) => {
    if (disabled) return;

    const raw = e.target.value;

    // Mobile virtual keyboard Backspace / Cut clears value to empty string
    if (raw === "") {
      if (value[index]) {
        const next = [...value];
        next[index] = "";
        onChange(next);
      }
      return;
    }

    const digits = raw.replace(/\D/g, "");
    if (!digits) return;

    // Handle multi-digit input (e.g. mobile OS one-time-code autofill)
    if (digits.length >= 6 || digits.length > 2) {
      applyMultiDigits(digits, index);
      return;
    }

    // Reject typing an invalid character next to an existing digit
    if (/[^0-9]/.test(raw) && digits === value[index]) {
      return;
    }

    // Extract single newly entered digit (supports replacing existing digit cleanly)
    const digit =
      digits.length === 2 && value[index]
        ? digits[0] === value[index]
          ? digits[1]
          : digits[0]
        : digits.slice(-1);

    const next = [...value];
    next[index] = digit;
    onChange(next);

    if (isCompleteOtp(next)) {
      onComplete?.(next.join(""));
    } else if (index < 5) {
      refs[index + 1].current?.focus();
    }
  };

  const handlePaste = (e, index) => {
    e.preventDefault();
    if (disabled) return;

    const rawText = e.clipboardData.getData("text");
    const sixDigitMatch = rawText.match(/(?<!\d)\d{6}(?!\d)/);
    const pasted = sixDigitMatch
      ? sixDigitMatch[0]
      : rawText.replace(/\D/g, "").slice(0, 6);

    applyMultiDigits(pasted, index);
  };

  return (
    <div className="flex justify-center gap-2 sm:gap-3" role="group" aria-label="OTP input">
      {value.map((digit, index) => (
        <input
          key={index}
          ref={refs[index]}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={digit}
          disabled={disabled}
          aria-label={`OTP digit ${index + 1}`}
          className={`otp-box ${error ? "border-red-400" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={(e) => handlePaste(e, index)}
          onFocus={(e) => e.target.select()}
          autoComplete={index === 0 ? "one-time-code" : "off"}
        />
      ))}
    </div>
  );
};

export default OTPInput;
