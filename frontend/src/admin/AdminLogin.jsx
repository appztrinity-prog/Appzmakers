import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaArrowLeft,
  FaKey,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/services';
import { getApiErrorMessage } from '../utils/apiError';
import Logo from '../components/ui/Logo';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // 'login' | 'forgot-email' | 'forgot-otp' | 'forgot-new-password'
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { register, handleSubmit } = useForm();

  const onLoginSubmit = async (data) => {
    setLoading(true);
    try {
      await login({
        email: String(data.email || '').trim(),
        password: String(data.password || '').trim(),
      });
      toast.success('Welcome back!');
      navigate('/admin');
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, err?.message || 'Invalid email or password')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetOtp = async (e) => {
    e.preventDefault();
    const cleaned = resetEmail.trim().toLowerCase();
    if (!cleaned) {
      toast.error('Please enter your admin email');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: cleaned });
      toast.success(res?.message || '6-digit verification code sent to your email');
      setResetEmail(cleaned);
      setOtp('');
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('forgot-otp');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to send verification code'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.verifyForgotPasswordOtp({
        email: resetEmail.trim().toLowerCase(),
        otp: code,
      });
      const token = res?.data?.resetToken;
      if (!token) {
        toast.error('Verification failed. Please try again.');
        return;
      }
      setResetToken(token);
      toast.success('OTP verified! Now set your new password.');
      setMode('forgot-new-password');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid or expired verification code'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetToken) {
      toast.error('Please verify your OTP first');
      setMode('forgot-otp');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({
        email: resetEmail.trim().toLowerCase(),
        resetToken,
        newPassword,
        confirmPassword,
      });
      toast.success('Password reset successfully! You can now sign in.');
      setOtp('');
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to reset password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#061335] via-[#0c2e8a] to-[#081f5c] p-4 sm:p-6">
      {/* Architectural mint dot matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage: 'radial-gradient(#50d8af 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute -left-28 top-1/4 h-96 w-96 rounded-full bg-[#50d8af]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-28 bottom-1/4 h-96 w-96 rounded-full bg-[#5c84ff]/20 blur-3xl" />

      {/* Main Modern Split Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/15 bg-white/95 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl lg:grid-cols-12"
      >
        {/* Left Branded Portal Showcase (desktop) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0c2e8a] via-[#09236b] to-[#061642] p-10 text-white lg:col-span-5 lg:flex">
          {/* Orbital wireframe SVG artifact */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 opacity-25"
            viewBox="0 0 260 260"
            fill="none"
          >
            <circle cx="130" cy="130" r="110" stroke="#50d8af" strokeWidth="1" strokeDasharray="6 8" />
            <circle cx="130" cy="130" r="74" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.45" />
            <circle cx="130" cy="20" r="4" fill="#50d8af" />
          </svg>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-[#50d8af]/25 blur-3xl"
          />

          <div className="relative z-10">
            <Logo
              variant="light"
              imgClass="h-14 w-auto"
              wrapperClass="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-lg ring-1 ring-white/40"
            />
            <div className="mt-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#50d8af]/40 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#50d8af]">
                <FaShieldAlt className="text-xs" /> Admin Portal
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-white">
                Manage Your Digital Platform{' '}
                <span className="text-[#50d8af]">Securely</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Control website content, services, consultations, team profiles, and security settings from one unified dashboard.
              </p>
            </div>
          </div>
        </div>

        {/* Right Interactive Auth Panel */}
        <div className="flex flex-col justify-center bg-white p-7 sm:p-10 lg:col-span-7 lg:p-12">
          {/* Mobile logo */}
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo
              variant="dark"
              imgClass="h-14 w-auto"
            />
          </div>

          <AnimatePresence mode="wait">
            {mode === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-7">
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#0c2e8a] sm:text-3xl">
                    Welcome Back
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Sign in to access the AppZ Makers Admin Dashboard.
                  </p>
                </div>

                <form onSubmit={handleSubmit(onLoginSubmit)} className="space-y-5">
                  <div>
                    <label className="label text-slate-700" htmlFor="admin-email">
                      Email Address
                    </label>
                    <div className="relative">
                      <FaEnvelope className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                      <input
                        id="admin-email"
                        type="email"
                        autoComplete="email"
                        placeholder="admin@appzmakers.com"
                        className="input-field !pl-10"
                        {...register('email', { required: true })}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="label !mb-0 text-slate-700" htmlFor="admin-password">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setMode('forgot-email')}
                        className="text-xs font-semibold text-[#0c2e8a] hover:text-[#1542b8] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <FaLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="input-field !pl-10 !pr-11"
                        {...register('password', { required: true })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0c2e8a] cursor-pointer"
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-[#0c2e8a] to-[#1542b8] py-3 text-sm font-bold text-white shadow-lg shadow-[#0c2e8a]/25 transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Signing in...' : 'Sign In'}
                  </button>
                </form>
              </motion.div>
            )}

            {mode === 'forgot-email' && (
              <motion.div
                key="forgot-email"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
              >
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0c2e8a] cursor-pointer"
                >
                  <FaArrowLeft className="text-[10px]" /> Back to Sign In
                </button>

                <div className="mb-6">
                  <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0c2e8a]/10 text-[#0c2e8a]">
                    <FaKey />
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#0c2e8a]">
                    Forgot Password?
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Enter your admin email address and we&apos;ll send you a 6-digit OTP verification code to reset your password.
                  </p>
                </div>

                <form onSubmit={handleRequestResetOtp} className="space-y-5">
                  <div>
                    <label className="label text-slate-700" htmlFor="reset-email">
                      Admin Email Address
                    </label>
                    <div className="relative">
                      <FaEnvelope className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="admin@appzmakers.com"
                        className="input-field !pl-10"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-[#0c2e8a] to-[#1542b8] py-3 text-sm font-bold text-white shadow-lg shadow-[#0c2e8a]/25 transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Sending code...' : 'Send Verification Code'}
                  </button>
                </form>
              </motion.div>
            )}

            {mode === 'forgot-otp' && (
              <motion.div
                key="forgot-otp"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
              >
                <button
                  type="button"
                  onClick={() => setMode('forgot-email')}
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0c2e8a] cursor-pointer"
                >
                  <FaArrowLeft className="text-[10px]" /> Change Email
                </button>

                <div className="mb-6">
                  <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#50d8af]/20 text-[#0c2e8a]">
                    <FaShieldAlt />
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#0c2e8a]">
                    Enter Verification Code
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Enter the 6-digit OTP sent to <strong className="text-slate-800">{resetEmail}</strong>. Once verified, you can set a new password.
                  </p>
                </div>

                <form onSubmit={handleVerifyResetOtp} className="space-y-5">
                  <div>
                    <label className="label text-slate-700" htmlFor="reset-otp">
                      6-Digit Verification Code (OTP)
                    </label>
                    <input
                      id="reset-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="input-field text-center font-mono text-2xl font-bold tracking-[0.5em]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-[#0c2e8a] to-[#1542b8] py-3 text-sm font-bold text-white shadow-lg shadow-[#0c2e8a]/25 transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Verifying code...' : 'Verify OTP'}
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleRequestResetOtp}
                      className="text-xs font-semibold text-[#0c2e8a] hover:underline disabled:opacity-50 cursor-pointer"
                    >
                      Didn&apos;t receive the code? Resend OTP
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {mode === 'forgot-new-password' && (
              <motion.div
                key="forgot-new-password"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    <FaShieldAlt className="text-[11px]" /> OTP Verified
                  </span>
                  <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0c2e8a]">
                    Set New Password
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Create a strong new password for <strong className="text-slate-800">{resetEmail}</strong>.
                  </p>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="label text-slate-700" htmlFor="reset-new-password">
                      New Password
                    </label>
                    <div className="relative">
                      <FaLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                      <input
                        id="reset-new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min. 8 chars (upper, lower, number, symbol)"
                        className="input-field !pl-10 !pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0c2e8a] cursor-pointer"
                      >
                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="label text-slate-700" htmlFor="reset-confirm-password">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <FaLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                      <input
                        id="reset-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="input-field !pl-10 !pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0c2e8a] cursor-pointer"
                      >
                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#50d8af] py-3 text-sm font-bold text-[#0c2e8a] shadow-lg shadow-[#50d8af]/25 transition-all hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Updating password...' : 'Save New Password'}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 border-t border-slate-100 pt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-[#0c2e8a]"
            >
              <FaArrowLeft className="text-xs" /> Back to Website
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
