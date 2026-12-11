import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FaCheck, FaXmark } from 'react-icons/fa6';
import { publicApi } from '../../api/services';
import HumanVerification from '../ui/HumanVerification';
import { getApiErrorMessage, isValidEmail, EMAIL_HELP } from '../../utils/apiError';
import {
  COUNTRY_PHONE_OPTIONS,
  findCountryByCode,
} from '../../utils/countryOptions';
import {
  buildInternationalPhone,
  sanitizePhoneDigits,
  validateInternationalPhone,
} from '../../utils/internationalPhone';

const TYPE_META = {
  book_demo: {
    title: 'Book Demo',
    purpose: 'book_demo',
    submitLabel: 'Submit demo request',
  },
  order_product: {
    title: 'Order Product',
    purpose: 'order_product',
    submitLabel: 'Submit order request',
  },
};

export default function ProductRequestFormModal({
  open,
  onClose,
  requestType,
  product,
}) {
  const meta = TYPE_META[requestType] || TYPE_META.book_demo;

  const [loading, setLoading] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailVerificationToken, setEmailVerificationToken] = useState('');
  const [otp, setOtp] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileRef = useRef(null);
  const [success, setSuccess] = useState(null);

  const [country, setCountry] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyDetails, setCompanyDetails] = useState('');
  const [address, setAddress] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('LK');
  const [phoneLocal, setPhoneLocal] = useState('');

  const selectedPhoneCountry = findCountryByCode(phoneCountryCode);
  const phonePlaceholder = selectedPhoneCountry.dialCode ? '771234567' : '+14155552671';

  useEffect(() => {
    if (!open) return;
    setSuccess(null);
    setEmailVerified(false);
    setEmailVerificationToken('');
    setOtp('');
    setTurnstileToken('');
    turnstileRef.current?.reset();
    setCountry('');
    setFullName('');
    setEmail('');
    setCompanyDetails('');
    setAddress('');
    setPhoneCountryCode('LK');
    setPhoneLocal('');
  }, [open, requestType]);

  if (!open) return null;

  const resetEmailVerification = () => {
    setEmailVerified(false);
    setEmailVerificationToken('');
    setOtp('');
  };

  const handleSendOtp = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error('Enter your email first.');
      return;
    }
    if (!isValidEmail(trimmed)) {
      toast.error(EMAIL_HELP);
      return;
    }
    resetEmailVerification();
    setOtpSending(true);
    try {
      await publicApi.sendProductRequestOtp({
        email: trimmed,
        purpose: meta.purpose,
      });
      toast.success('Verification code sent to your email.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not send verification code.'));
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    const trimmed = email.trim();
    if (!/^\d{6}$/.test(otp.trim())) {
      toast.error('Enter the 6-digit code from your email.');
      return;
    }
    setOtpVerifying(true);
    try {
      const res = await publicApi.verifyProductRequestOtp({
        email: trimmed,
        purpose: meta.purpose,
        otp: otp.trim(),
      });
      const token = res?.data?.emailVerificationToken;
      if (!token) {
        toast.error('Verification failed. Try again.');
        return;
      }
      setEmailVerificationToken(token);
      setEmailVerified(true);
      toast.success('Email verified.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid or expired code.'));
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!turnstileToken) {
      toast.error('Please complete human verification.');
      return;
    }
    if (!emailVerified || !emailVerificationToken) {
      toast.error('Verify your email before submitting.');
      return;
    }
    const name = fullName.trim();
    if (name.length < 2) {
      toast.error('Please enter your name.');
      return;
    }
    if (country.trim().length < 2) {
      toast.error('Please enter your country.');
      return;
    }
    const phoneError = validateInternationalPhone(selectedPhoneCountry.dialCode, phoneLocal);
    if (phoneError) {
      toast.error(phoneError);
      return;
    }
    if (companyDetails.trim().length < 2) {
      toast.error('Please enter company details.');
      return;
    }
    if (address.trim().length < 5) {
      toast.error('Please enter your address.');
      return;
    }

    const internationalPhone = buildInternationalPhone(
      selectedPhoneCountry.dialCode,
      phoneLocal
    );

    setLoading(true);
    try {
      const res = await publicApi.submitProductRequest({
        requestType: meta.purpose,
        productId: product.id,
        country: country.trim(),
        fullName: name,
        email: email.trim(),
        phone: internationalPhone,
        companyDetails: companyDetails.trim(),
        address: address.trim(),
        emailVerificationToken,
        turnstileToken,
      });
      setSuccess(res?.data || res);
      setTurnstileToken('');
      turnstileRef.current?.reset();
      toast.success('Request submitted successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not submit request.'));
      turnstileRef.current?.reset();
      setTurnstileToken('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-accent-600">
              {product?.name}
            </p>
            <h2 className="text-xl font-extrabold text-primary-900">{meta.title}</h2>
            <p className="mt-1 text-sm text-slate-500">
              No online payment — complete the form and our team will contact you.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <FaXmark />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {success ? (
            <div className="py-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-100 text-accent-700">
                <FaCheck className="text-xl" />
              </div>
              <h3 className="text-lg font-bold text-primary-900">Thank you!</h3>
              <p className="mt-2 text-sm text-slate-600">
                Reference:{' '}
                <span className="font-semibold text-primary-800">
                  {success.requestNumber}
                </span>
              </p>
              <p className="mt-2 text-sm text-slate-500">
                We sent a confirmation to {success.email || email}.
              </p>
              <button type="button" onClick={onClose} className="btn-primary mt-6">
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Country <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="input-field w-full"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Sri Lanka"
                  autoComplete="country-name"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Company details <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="input-field min-h-[88px] w-full"
                  value={companyDetails}
                  onChange={(e) => setCompanyDetails(e.target.value)}
                  placeholder="Company name, registration, industry, etc."
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Your name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="input-field w-full"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Contact number <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    className="input-field w-[120px] shrink-0"
                    value={phoneCountryCode}
                    onChange={(e) => {
                      setPhoneCountryCode(e.target.value);
                      setPhoneLocal('');
                    }}
                  >
                    {COUNTRY_PHONE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.dialCode ? `${opt.name} (${opt.dialCode})` : opt.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    className="input-field min-w-0 flex-1"
                    value={phoneLocal}
                    onChange={(e) =>
                      setPhoneLocal(sanitizePhoneDigits(e.target.value))
                    }
                    placeholder={phonePlaceholder}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="input-field min-h-[72px] w-full"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  className="input-field w-full bg-white"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailVerified) resetEmailVerification();
                  }}
                  required
                />
                {emailVerified ? (
                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-emerald-700">
                    <FaCheck className="text-xs" /> Email verified
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpSending}
                      className="inline-flex w-full items-center justify-center rounded-xl border border-primary-200 bg-white px-4 py-3 text-sm font-semibold text-primary-800 transition hover:bg-primary-50 disabled:opacity-50"
                    >
                      {otpSending ? 'Sending…' : 'Send verification code'}
                    </button>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        className="input-field flex-1 tracking-widest"
                        placeholder="6-digit code"
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                        }
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={otpVerifying}
                        className="btn-primary shrink-0 px-4 text-sm disabled:opacity-50"
                      >
                        {otpVerifying ? '…' : 'Verify'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <HumanVerification
                ref={turnstileRef}
                onVerify={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken('')}
                onError={() => setTurnstileToken('')}
                className="my-2"
              />

              <button
                type="submit"
                disabled={loading || !emailVerified || !turnstileToken}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? 'Submitting…' : meta.submitLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
