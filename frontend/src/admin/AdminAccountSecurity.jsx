import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  FaEnvelope,
  FaLock,
  FaShieldAlt,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaPaperPlane,
  FaArrowLeft,
  FaArrowRight,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { authApi, homeApi } from '../api/services';
import { normalizePublicSettings } from '../api/mappers';
import { resolveMediaUrl } from '../utils/mediaUrl';
import fallbackLogo from '../assets/logo.png';
import { getApiErrorMessage } from '../utils/apiError';

export default function AdminAccountSecurity() {
  const { user, updateSession, logout } = useAuth();
  const navigate = useNavigate();

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(settingsRes);
  const companyLogoUrl = resolveMediaUrl(settings.companyLogo) || fallbackLogo;
  const companyName = settings.companyName || 'AppZ Makers';

  // 'menu' | 'change-email' | 'change-password'
  const [activeFlow, setActiveFlow] = useState('menu');

  // Change Email state ('current-email' | 'verify-current-otp' | 'new-email' | 'verify-new-otp')
  const [emailStep, setEmailStep] = useState('current-email');
  const [emailCurrentInput, setEmailCurrentInput] = useState('');
  const [currentEmailOtp, setCurrentEmailOtp] = useState('');
  const [currentEmailToken, setCurrentEmailToken] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newEmailOtp, setNewEmailOtp] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  // Change Password state ('current-email' | 'verify-otp' | 'new-password')
  const [pwStep, setPwStep] = useState('current-email');
  const [pwCurrentEmail, setPwCurrentEmail] = useState('');
  const [pwOtp, setPwOtp] = useState('');
  const [pwVerificationToken, setPwVerificationToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [showPwNew, setShowPwNew] = useState(false);
  const [showPwConfirm, setShowPwConfirm] = useState(false);

  const resetAllFlows = () => {
    setActiveFlow('menu');
    setEmailStep('current-email');
    setEmailCurrentInput('');
    setCurrentEmailOtp('');
    setCurrentEmailToken('');
    setNewEmail('');
    setNewEmailOtp('');
    setPwStep('current-email');
    setPwCurrentEmail('');
    setPwOtp('');
    setPwVerificationToken('');
    setNewPassword('');
    setConfirmPassword('');
  };

  // ── CHANGE EMAIL HANDLERS (Double OTP: Current Email + New Email) ──

  const handleRequestCurrentEmailOtp = async (e) => {
    e.preventDefault();
    const cleaned = emailCurrentInput.trim().toLowerCase();
    if (!cleaned) {
      toast.error('Please enter your current admin email');
      return;
    }
    setEmailLoading(true);
    try {
      await authApi.requestChangeEmailCurrentOtp({ currentEmail: cleaned });
      setEmailCurrentInput(cleaned);
      setCurrentEmailOtp('');
      setEmailStep('verify-current-otp');
      toast.success(`6-digit verification code sent to ${cleaned}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to send verification code'));
    } finally {
      setEmailLoading(false);
    }
  };

  const handleVerifyCurrentEmailOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(currentEmailOtp.trim())) {
      toast.error('Enter the 6-digit verification code');
      return;
    }
    setEmailLoading(true);
    try {
      const res = await authApi.verifyChangeEmailCurrentOtp({ otp: currentEmailOtp.trim() });
      const token = res?.data?.currentEmailToken;
      if (!token) {
        toast.error('Verification failed. Please try again.');
        return;
      }
      setCurrentEmailToken(token);
      setNewEmail('');
      setNewEmailOtp('');
      setEmailStep('new-email');
      toast.success('Current email verified! Now enter your new admin email.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid or expired verification code'));
    } finally {
      setEmailLoading(false);
    }
  };

  const handleRequestNewEmailOtp = async (e) => {
    e.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();
    if (!cleaned) {
      toast.error('Please enter your new admin email');
      return;
    }
    setEmailLoading(true);
    try {
      await authApi.requestChangeEmailNewOtp({
        currentEmailToken,
        newEmail: cleaned,
      });
      setNewEmail(cleaned);
      setNewEmailOtp('');
      setEmailStep('verify-new-otp');
      toast.success(`6-digit verification code sent to ${cleaned}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to send code to new email'));
    } finally {
      setEmailLoading(false);
    }
  };

  const handleConfirmNewEmail = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(newEmailOtp.trim())) {
      toast.error('Enter the 6-digit verification code sent to your new email');
      return;
    }
    setEmailLoading(true);
    try {
      const res = await authApi.changeEmail({
        currentEmailToken,
        newEmail: newEmail.trim().toLowerCase(),
        otp: newEmailOtp.trim(),
      });
      if (res?.data?.token || res?.data?.admin) {
        updateSession({ token: res.data.token, admin: res.data.admin });
      }
      toast.success('Login email updated successfully!');
      resetAllFlows();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid or expired verification code'));
    } finally {
      setEmailLoading(false);
    }
  };

  // ── CHANGE PASSWORD HANDLERS (Current Email -> OTP -> New Password) ──

  const handleRequestPasswordOtp = async (e) => {
    e.preventDefault();
    const cleaned = pwCurrentEmail.trim().toLowerCase();
    if (!cleaned) {
      toast.error('Please enter your current admin email');
      return;
    }
    setPwLoading(true);
    try {
      await authApi.requestChangePasswordOtp({ currentEmail: cleaned });
      setPwCurrentEmail(cleaned);
      setPwOtp('');
      setPwVerificationToken('');
      setPwStep('verify-otp');
      toast.success(`6-digit verification code sent to ${cleaned}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to send verification code'));
    } finally {
      setPwLoading(false);
    }
  };

  const handleVerifyPasswordOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pwOtp.trim())) {
      toast.error('Enter the 6-digit verification code');
      return;
    }
    setPwLoading(true);
    try {
      const res = await authApi.verifyChangePasswordOtp({ otp: pwOtp.trim() });
      const token = res?.data?.verificationToken;
      if (!token) {
        toast.error('Verification failed. Please try again.');
        return;
      }
      setPwVerificationToken(token);
      setPwStep('new-password');
      toast.success('OTP verified! Now set your new password.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid or expired verification code'));
    } finally {
      setPwLoading(false);
    }
  };

  const handleConfirmPasswordChange = async (e) => {
    e.preventDefault();
    if (!pwVerificationToken) {
      toast.error('Please verify your OTP first');
      setPwStep('verify-otp');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match');
      return;
    }
    setPwLoading(true);
    try {
      await authApi.changePassword({
        verificationToken: pwVerificationToken,
        newPassword,
        confirmPassword,
      });
      toast.success('Password updated! Please sign in with your new password.');
      logout();
      navigate('/admin/login');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to change password'));
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Account &amp; Security
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your admin login credentials with email OTP verification.
        </p>
      </div>

      {/* Admin Profile Card with Company Logo */}
      <div className="card p-5 sm:p-6 dark:bg-gray-800 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm dark:border-gray-600">
            <img
              src={companyLogoUrl}
              alt={companyName}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-bold text-gray-900 dark:text-white truncate">
              {user?.fullName || user?.name || 'Admin'}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
              {user?.email}
            </div>
            {user?.role && (
              <span className="mt-1.5 inline-block rounded-md bg-[#0c2e8a]/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#0c2e8a] dark:bg-[#0c2e8a] dark:text-[#50d8af]">
                {String(user.role).replace('_', ' ')}
              </span>
            )}
          </div>
        </div>
        <div className="inline-flex items-center gap-2 self-start sm:self-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-[#50d8af]">
          <FaShieldAlt /> OTP Protected
        </div>
      </div>

      {/* INITIAL OPTIONS MENU */}
      {activeFlow === 'menu' && (
        <div className="grid gap-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveFlow('change-email')}
            className="group card p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0c2e8a] hover:shadow-lg dark:bg-gray-800 dark:border-gray-700 dark:hover:border-[#50d8af] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0c2e8a]/10 text-[#0c2e8a] text-lg transition-colors group-hover:bg-[#0c2e8a] group-hover:text-white dark:bg-[#0c2e8a] dark:text-[#50d8af]">
                <FaEnvelope />
              </span>
              <FaArrowRight className="text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0c2e8a] dark:group-hover:text-[#50d8af]" />
            </div>
            <h2 className="mt-5 text-lg font-bold text-gray-900 dark:text-white">
              Change Login Email
            </h2>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              Verify your current email via OTP, then verify your new email via OTP to prevent fake accounts.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveFlow('change-password')}
            className="group card p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0c2e8a] hover:shadow-lg dark:bg-gray-800 dark:border-gray-700 dark:hover:border-[#50d8af] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#50d8af]/20 text-[#0c2e8a] text-lg transition-colors group-hover:bg-[#50d8af] dark:bg-[#0c2e8a] dark:text-[#50d8af]">
                <FaLock />
              </span>
              <FaArrowRight className="text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0c2e8a] dark:group-hover:text-[#50d8af]" />
            </div>
            <h2 className="mt-5 text-lg font-bold text-gray-900 dark:text-white">
              Change Password
            </h2>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              Confirm your current admin email, verify the 6-digit OTP, and set your new password.
            </p>
          </button>
        </div>
      )}

      {/* CHANGE EMAIL FLOW (4 STEPS: Current Email -> Verify Current OTP -> New Email -> Verify New OTP) */}
      {activeFlow === 'change-email' && (
        <div className="card p-6 sm:p-8 max-w-xl dark:bg-gray-800 dark:border-gray-700">
          <button
            type="button"
            onClick={resetAllFlows}
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#0c2e8a] dark:text-gray-400 dark:hover:text-[#50d8af] cursor-pointer"
          >
            <FaArrowLeft className="text-[10px]" /> Back to Security Options
          </button>

          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700 pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0c2e8a]/10 text-[#0c2e8a] dark:bg-[#0c2e8a] dark:text-[#50d8af]">
              <FaEnvelope />
            </span>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {emailStep === 'current-email' && 'Step 1: Confirm Current Email'}
                {emailStep === 'verify-current-otp' && 'Step 2: Verify Current Email OTP'}
                {emailStep === 'new-email' && 'Step 3: Enter New Admin Email'}
                {emailStep === 'verify-new-otp' && 'Step 4: Verify New Email OTP'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {emailStep === 'current-email' && 'Enter your current admin email to receive a 6-digit verification code.'}
                {emailStep === 'verify-current-otp' && `Enter the 6-digit OTP sent to ${emailCurrentInput}.`}
                {emailStep === 'new-email' && 'Enter the new email address. We will send an OTP to verify it is a real inbox.'}
                {emailStep === 'verify-new-otp' && `Enter the 6-digit OTP sent to ${newEmail} to complete the update.`}
              </p>
            </div>
          </div>

          {emailStep === 'current-email' && (
            <form onSubmit={handleRequestCurrentEmailOtp} className="space-y-4">
              <div>
                <label className="label">Current Admin Email</label>
                <input
                  type="email"
                  required
                  value={emailCurrentInput}
                  onChange={(e) => setEmailCurrentInput(e.target.value)}
                  placeholder="Enter your current admin email"
                  className="input-field"
                />
              </div>
              <button
                type="submit"
                disabled={emailLoading}
                className="btn-primary w-full justify-center text-sm !py-2.5 cursor-pointer"
              >
                {emailLoading ? (
                  'Sending code...'
                ) : (
                  <>
                    <FaPaperPlane className="text-xs" /> Send Verification Code
                  </>
                )}
              </button>
            </form>
          )}

          {emailStep === 'verify-current-otp' && (
            <form onSubmit={handleVerifyCurrentEmailOtp} className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#50d8af]">
                  <FaCheckCircle /> Code sent to {emailCurrentInput}
                </div>
                <div>
                  <label className="label">6-Digit OTP Code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={currentEmailOtp}
                    onChange={(e) => setCurrentEmailOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="input-field text-center font-mono text-2xl font-bold tracking-[0.45em]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={emailLoading}
                className="btn-primary w-full justify-center text-sm !py-2.5 cursor-pointer"
              >
                {emailLoading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setEmailStep('current-email')}
                  className="font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={emailLoading}
                  onClick={handleRequestCurrentEmailOtp}
                  className="font-semibold text-primary-600 dark:text-blue-300 hover:underline cursor-pointer"
                >
                  Resend OTP code
                </button>
              </div>
            </form>
          )}

          {emailStep === 'new-email' && (
            <form onSubmit={handleRequestNewEmailOtp} className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-[#50d8af]">
                <FaCheckCircle /> Current Email Verified
              </div>

              <div>
                <label className="label">New Admin Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="new-admin@yourdomain.com"
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={emailLoading}
                className="btn-primary w-full justify-center text-sm !py-2.5 cursor-pointer"
              >
                {emailLoading ? (
                  'Sending code...'
                ) : (
                  <>
                    <FaPaperPlane className="text-xs" /> Send OTP to New Email
                  </>
                )}
              </button>
            </form>
          )}

          {emailStep === 'verify-new-otp' && (
            <form onSubmit={handleConfirmNewEmail} className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#50d8af]">
                  <FaCheckCircle /> Verification code sent to {newEmail}
                </div>
                <div>
                  <label className="label">6-Digit OTP Code (from New Email)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={newEmailOtp}
                    onChange={(e) => setNewEmailOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="input-field text-center font-mono text-2xl font-bold tracking-[0.45em]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={emailLoading}
                className="btn-primary w-full justify-center text-sm !py-2.5 cursor-pointer"
              >
                {emailLoading ? 'Verifying & Updating...' : 'Verify OTP & Update Email'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setEmailStep('new-email')}
                  className="font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 cursor-pointer"
                >
                  Change new email
                </button>
                <button
                  type="button"
                  disabled={emailLoading}
                  onClick={handleRequestNewEmailOtp}
                  className="font-semibold text-primary-600 dark:text-blue-300 hover:underline cursor-pointer"
                >
                  Resend OTP code
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* CHANGE PASSWORD FLOW (3 STEPS: Current Email -> Verify OTP -> Set New Password) */}
      {activeFlow === 'change-password' && (
        <div className="card p-6 sm:p-8 max-w-xl dark:bg-gray-800 dark:border-gray-700">
          <button
            type="button"
            onClick={resetAllFlows}
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#0c2e8a] dark:text-gray-400 dark:hover:text-[#50d8af] cursor-pointer"
          >
            <FaArrowLeft className="text-[10px]" /> Back to Security Options
          </button>

          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700 pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0c2e8a]/10 text-[#0c2e8a] dark:bg-[#0c2e8a] dark:text-[#50d8af]">
              <FaLock />
            </span>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {pwStep === 'current-email' && 'Step 1: Confirm Current Email'}
                {pwStep === 'verify-otp' && 'Step 2: Verify OTP Code'}
                {pwStep === 'new-password' && 'Step 3: Set New Password'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {pwStep === 'current-email' && 'Enter your current admin email to receive a 6-digit verification code.'}
                {pwStep === 'verify-otp' && `Enter the 6-digit code sent to ${pwCurrentEmail}.`}
                {pwStep === 'new-password' && 'Your OTP is verified. Enter and confirm your new password.'}
              </p>
            </div>
          </div>

          {pwStep === 'current-email' && (
            <form onSubmit={handleRequestPasswordOtp} className="space-y-4">
              <div>
                <label className="label">Current Admin Email</label>
                <input
                  type="email"
                  required
                  value={pwCurrentEmail}
                  onChange={(e) => setPwCurrentEmail(e.target.value)}
                  placeholder="Enter your current admin email"
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="btn-primary w-full justify-center text-sm !py-2.5 cursor-pointer"
              >
                {pwLoading ? (
                  'Sending code...'
                ) : (
                  <>
                    <FaPaperPlane className="text-xs" /> Send Verification Code
                  </>
                )}
              </button>
            </form>
          )}

          {pwStep === 'verify-otp' && (
            <form onSubmit={handleVerifyPasswordOtp} className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#50d8af]">
                  <FaCheckCircle /> Code sent to {pwCurrentEmail}
                </div>
                <div>
                  <label className="label">6-Digit OTP Code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pwOtp}
                    onChange={(e) => setPwOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="input-field text-center font-mono text-2xl font-bold tracking-[0.45em]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="btn-primary w-full justify-center text-sm !py-2.5 cursor-pointer"
              >
                {pwLoading ? 'Verifying code...' : 'Verify OTP'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setPwStep('current-email')}
                  className="font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={pwLoading}
                  onClick={handleRequestPasswordOtp}
                  className="font-semibold text-primary-600 dark:text-blue-300 hover:underline cursor-pointer"
                >
                  Resend OTP code
                </button>
              </div>
            </form>
          )}

          {pwStep === 'new-password' && (
            <form onSubmit={handleConfirmPasswordChange} className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-[#50d8af]">
                <FaCheckCircle /> OTP Verified
              </div>

              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <input
                    type={showPwNew ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 chars (upper, lower, number, symbol)"
                    className="input-field !pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwNew((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPwNew ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showPwConfirm ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="input-field !pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwConfirm((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPwConfirm ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={pwLoading}
                className="btn-primary w-full justify-center text-sm !py-2.5 cursor-pointer"
              >
                {pwLoading ? 'Updating password...' : 'Save New Password'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
