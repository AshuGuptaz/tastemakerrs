"use client";

import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import toast from "react-hot-toast";
import PhotoPage from "@/components/ui/PhotoPage";
import { normalizePhone } from "@/lib/phone";

type SendRes = {
  enabled?: boolean;
  otpId?: string;
  channels?: { email: boolean; sms: boolean };
  devCode?: string;
  error?: string;
  retryAfter?: number;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function SignInCard({ onSignedIn }: { onSignedIn: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<"contact" | "code">("contact");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otpId, setOtpId] = useState<string | null>(null);
  const [channels, setChannels] = useState<{ email: boolean; sms: boolean }>({ email: false, sms: false });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const send = async () => {
    const nameTrimmed = name.trim();
    if (!nameTrimmed) return toast.error("Enter your name");
    if (!/^[6-9]\d{9}$/.test(phone)) return toast.error("Enter a valid 10-digit mobile number");
    const emailTrimmed = email.trim();
    if (emailTrimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) return toast.error("Enter a valid email address");
    setBusy(true);
    try {
      const res: SendRes = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailTrimmed || undefined, phone, name: nameTrimmed }),
      }).then((r) => r.json());

      if (res.enabled === false) {
        toast.error("Sign-in is temporarily unavailable. Please try again later.");
        return;
      }
      if (res.error) {
        if (res.retryAfter) setCooldown(res.retryAfter);
        toast.error(res.error);
        return;
      }
      setOtpId(res.otpId || null);
      setChannels(res.channels || { email: false, sms: false });
      setCooldown(30);
      setCode("");
      setStep("code");
      if (res.devCode) toast.success(`Dev code: ${res.devCode}`, { duration: 8000 });
    } catch {
      toast.error("Could not send the code. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const verify = async (codeArg?: string) => {
    const theCode = codeArg ?? code;
    if (theCode.length !== 6 || !otpId || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpId, code: theCode }),
      }).then((r) => r.json());
      if (res.ok) {
        toast.success("Signed in!");
        onSignedIn();
      } else {
        toast.error(res.error || "Incorrect code");
        setCode("");
      }
    } catch {
      toast.error("Verification failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const dest = channels.sms ? `your phone ••• ${phone.slice(-4)}` : "your email";

  return (
    <PhotoPage src="/images/gallery/lily-cake.jpg">
          <AnimatePresence mode="wait" initial={false}>
            {step === "contact" ? (
              <m.div
                key="contact"
                initial={reduce ? false : { opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <h1 className="font-display text-[clamp(2.6rem,5vw,4.5rem)] font-semibold leading-none text-cocoa">Sign in</h1>
                <p className="t-lead mt-4">
                  New here or back for more, it&apos;s the same: we send you a code, no password. Then reorder in a tap and get a reminder before birthdays.
                </p>

                <div className="mt-8 space-y-5">
                  <Field label="Name">
                    <input name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="Your name" className="input" />
                  </Field>
                  <Field label="Mobile">
                    <input name="tel" type="tel" autoComplete="tel-national" inputMode="numeric" value={phone} onChange={(e) => setPhone(normalizePhone(e.target.value))} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="10-digit mobile number" className="input" />
                  </Field>
                  <Field label="Email" hint="optional">
                    <input name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="you@email.com" className="input" />
                  </Field>
                </div>

                <button onClick={send} disabled={busy} className="btn-accent mt-7 w-full !py-4 text-base">
                  {busy ? "Sending…" : "Send my code"}
                </button>
              </m.div>
            ) : (
              <m.div
                key="code"
                initial={reduce ? false : { opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <h1 className="font-display text-[clamp(2.6rem,5vw,4.5rem)] font-semibold leading-none text-cocoa">Enter your code</h1>
                <p className="t-lead mt-4">
                  We sent a 6-digit code to <span className="font-semibold text-ink">{dest}</span>.
                </p>

                <div className="mt-6">
                  <CodeInput value={code} disabled={busy} onChange={setCode} onComplete={(full) => { setCode(full); verify(full); }} />
                </div>

                <button onClick={() => verify()} disabled={code.length !== 6 || busy} className="btn-accent mt-7 w-full !py-4 text-base">
                  {busy ? "Verifying…" : "Verify & sign in"}
                </button>

                <div className="mt-4 flex items-center justify-between text-sm">
                  <button onClick={() => { setStep("contact"); setCode(""); }} className="font-semibold text-ink-mut transition-colors hover:text-ink">
                    ← Change details
                  </button>
                  <button onClick={send} disabled={cooldown > 0 || busy} className="font-semibold text-flame transition-colors hover:text-flame-700 disabled:text-ink-mut/50">
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>

          <p className="mt-6 text-sm text-ink-mut">
            By continuing you agree to our{" "}
            <a href="/privacy-policy" className="underline decoration-line underline-offset-2 hover:text-flame">privacy policy</a>.
          </p>
    </PhotoPage>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">
        {label}
        {hint && <span className="font-normal text-ink-mut"> ({hint})</span>}
      </span>
      {children}
    </label>
  );
}

/** Premium segmented 6-digit code input: auto-advance, backspace-back, paste-fill. */
function CodeInput({
  value,
  onChange,
  onComplete,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete: (v: string) => void;
  disabled?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const commit = (next: string) => {
    const clean = next.replace(/\D/g, "").slice(0, 6);
    onChange(clean);
    if (clean.length === 6) onComplete(clean);
  };

  const handleChange = (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    if (!digits) return;
    // Mobile SMS autofill (iOS QuickType, Android SMS Retriever) inserts the
    // full code into whichever box is focused as one native input event —
    // not six separate keystrokes. Treat that like a paste of the whole code.
    if (digits.length > 1) {
      commit(digits.slice(0, 6));
      refs.current[Math.min(digits.length, 6) - 1]?.focus();
      return;
    }
    const arr = value.padEnd(6).split("");
    arr[i] = digits;
    const next = arr.join("").trimEnd();
    commit(next);
    if (i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const arr = value.padEnd(6).split("");
      if (arr[i]?.trim()) {
        arr[i] = " ";
        onChange(arr.join("").trimEnd());
      } else if (i > 0) {
        arr[i - 1] = " ";
        onChange(arr.join("").trimEnd());
        refs.current[i - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && i > 0) {
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < 5) {
      refs.current[i + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    commit(pasted);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  };

  return (
    <div className="flex justify-between gap-2 sm:gap-2.5" onPaste={handlePaste}>
      {Array.from({ length: 6 }).map((_, i) => {
        const filled = !!value[i]?.trim();
        return (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            disabled={disabled}
            value={value[i]?.trim() || ""}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKey(i, e)}
            onFocus={(e) => e.target.select()}
            aria-label={`Digit ${i + 1}`}
            className={`h-14 w-full rounded-xl border bg-surface text-center font-display text-2xl font-semibold text-ink transition focus:outline-none focus:ring-2 focus:ring-flame/30 disabled:opacity-50 ${
              filled ? "border-flame bg-flame/[0.04]" : "border-line focus:border-flame"
            }`}
          />
        );
      })}
    </div>
  );
}
