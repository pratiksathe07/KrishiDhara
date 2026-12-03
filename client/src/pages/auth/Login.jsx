import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import OTPInput from "../../components/ui/OTPInput";
import { loginRequestOTP, loginVerifyOTP } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

import AnimatedBackground from "../../components/ui/AnimatedBackground";
import { Sprout } from "lucide-react";
import { useTranslation } from "react-i18next";

const RESEND_COOLDOWN = 30;

/**
 * Login page — 2-step passwordless OTP login.
 * Step 1: Enter email → request OTP
 * Step 2: Enter OTP → verify + receive auth cookie → redirect to dashboard
 */
const Login = () => {
  const navigate = useNavigate();
  const { setAuthUser, isAuthenticated, role } = useAuth();
  const { t } = useTranslation();

  const [loginStep, setLoginStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const verifyingRef = useRef(false);
  const succeededRef = useRef(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && role) {
      navigate(`/${role}/dashboard`, { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const handleRequestOTP = async (data) => {
    setLoading(true);
    setError("");
    try {
      await loginRequestOTP({ email: data.email });
      setEmail(data.email.trim().toLowerCase());
      setCooldown(RESEND_COOLDOWN);
      setLoginStep(2);
      toast.success("OTP sent! Please check your email.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = useCallback((nextDigits) => {
    setOtpDigits(nextDigits);
    setError((prev) => (prev ? "" : prev));
  }, []);

  const handleVerifyOTP = useCallback(
    async (submittedOtp) => {
      if (verifyingRef.current || succeededRef.current) return;

      const otp = typeof submittedOtp === "string" ? submittedOtp : otpDigits.join("");
      if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
        setError("Please enter all 6 digits.");
        return;
      }

      verifyingRef.current = true;
      setError("");
      setLoading(true);
      try {
        const res = await loginVerifyOTP({ email, otp });
        const user = res.data.data.user;
        succeededRef.current = true;
        setAuthUser(user);
        toast.success(`Welcome back, ${user.firstName}!`);
        navigate(`/${user.role}/dashboard`, { replace: true });
      } catch (err) {
        setError(err.message);
      } finally {
        verifyingRef.current = false;
        setLoading(false);
      }
    },
    [email, navigate, otpDigits, setAuthUser]
  );

  const handleResend = async () => {
    setResending(true);
    setError("");
    succeededRef.current = false;
    try {
      await loginRequestOTP({ email });
      toast.success("New OTP sent!");
      setOtpDigits(["", "", "", "", "", ""]);
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <AnimatedBackground>
      <div className="auth-card">
        {/* Brand header */}
        <div className="text-center mb-8 relative z-10 flex flex-col items-center">
          <img
            src="/logo.png"
            alt="KrishiDhara Logo"
            className="h-20 w-auto mx-auto object-contain mb-3 animate-float drop-shadow-xl"
          />
          <p className="text-xs font-bold text-primary-200 bg-black/40 backdrop-blur-md inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-white/20 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-400"></span>
            {t('common.appTagline')}
          </p>
        </div>

        <div className="auth-glass-card">
          {loginStep === 1 ? (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-1 tracking-tight">{t('login.welcomeBack')}</h2>
              <p className="text-sm text-white/65 mb-6 font-medium">{t('login.enterEmailPrompt')}</p>

              <form onSubmit={handleSubmit(handleRequestOTP)} noValidate>
                <Input
                  id="loginEmail"
                  label={t('login.emailLabel')}
                  placeholder={t('login.emailPlaceholder')}
                  type="email"
                  error={errors.email?.message || error}
                  {...register("email", {
                    required: "Email is required.",
                    pattern: { value: /^\S+@\S+\.\S+$/, message: "Please enter a valid email address." },
                  })}
                />
                <Button type="submit" loading={loading} className="mt-4">
                  {t('login.getOtp')}
                </Button>
              </form>
            </div>
          ) : (
            <form
              className="animate-slide-up"
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyOTP();
              }}
              noValidate
            >
              <h2 className="text-2xl font-bold text-white mb-1 tracking-tight">{t('login.enterOtp')}</h2>
              <div className="flex items-center gap-2 bg-primary-500/15 border border-primary-400/30 rounded-xl px-4 py-3 mb-6 mt-3 shadow-inner">
                <svg className="h-5 w-5 text-primary-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span className="text-sm font-semibold text-primary-200 tracking-wide">{email}</span>
              </div>

              <div className="mb-6">
                <label className="input-label block text-center mb-3 font-semibold">{t('login.otpLabel')}</label>
                <OTPInput
                  value={otpDigits}
                  onChange={handleOtpChange}
                  onComplete={handleVerifyOTP}
                  onEnter={handleVerifyOTP}
                  autoFocus
                  disabled={loading}
                  error={!!error}
                />
                {error && <p className="error-text text-center mt-3 font-medium" role="alert">{error}</p>}
              </div>

              <Button
                type="submit"
                loading={loading}
                disabled={otpDigits.join("").length !== 6}
              >
                {t('login.verifyAndLogin')}
              </Button>

              <div className="flex items-center justify-between mt-6 px-1">
                <button
                  type="button"
                  onClick={() => {
                    setLoginStep(1);
                    setError("");
                    setOtpDigits(["", "", "", "", "", ""]);
                    succeededRef.current = false;
                  }}
                  className="btn-ghost"
                >
                  ← {t('login.changeEmail')}
                </button>
                {cooldown > 0 ? (
                  <span className="text-sm font-medium text-white/50 bg-white/10 px-3 py-1 rounded-full border border-white/15">
                    {t('login.resendIn')} <span className="font-bold text-white/80 tabular-nums">{cooldown}s</span>
                  </span>
                ) : (
                  <button type="button" onClick={handleResend} disabled={resending || loading} className="btn-ghost">
                    {resending ? t('login.sending') : t('login.resendOtp')}
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-white/15">
            <p className="text-center text-sm font-medium text-white/60">
              {t('login.noAccount')}{" "}
              <Link to="/register" className="font-bold text-primary-400 hover:text-primary-300 transition-colors">
                {t('login.registerHere')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AnimatedBackground>
  );
};

export default Login;
