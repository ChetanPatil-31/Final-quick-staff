import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import loginBg from '../../assets/login_background.png';
import api from '../../api/client.js';

/**
 * Forgot Password — 3-step flow on one page:
 *  Step 1: Enter email  → POST /api/auth/request-otp  → get OTP code
 *  Step 2: Enter OTP    → shown in UI (dev mode: code is returned by API)
 *  Step 3: New password → POST /api/auth/reset-password
 */
export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 | 2 | 3
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpHint, setOtpHint] = useState(''); // returned by backend (dev-only)
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  /* ─── Step 1: Request OTP ─────────────────────────────────────── */
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError('');
    if (!email) { setError('Please enter your email address.'); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/request-otp', { email, purpose: 'reset_password' });
      // Backend returns the OTP code directly (dev mode — no email service)
      setOtpHint(res.data.code || '');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error requesting reset code.');
    } finally {
      setLoading(false);
    }
  };

  /* ─── Step 2: Verify OTP (client-side pre-check, real check on step 3) ── */
  const handleVerifyOTP = (e) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      setError('Please enter the 6-digit code.');
      return;
    }
    setStep(3);
  };

  /* ─── Step 3: Reset Password ──────────────────────────────────── */
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { email, code: otp, new_password: newPassword });
      setSuccess('Password reset successfully!');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  /* ─── Step metadata ───────────────────────────────────────────── */
  const steps = [
    { num: 1, label: 'Enter Email' },
    { num: 2, label: 'Verify Code' },
    { num: 3, label: 'New Password' },
  ];

  return (
    <div className="font-display bg-[#f5f7f8] dark:bg-[#101922] text-[#111418] dark:text-[#f5f7f8] min-h-screen">
      <div className="flex min-h-screen w-full">

        {/* Left panel */}
        <div
          className="relative hidden lg:flex w-1/2 flex-col items-start justify-center bg-cover bg-center"
          style={{ backgroundImage: `url(${loginBg})` }}
        >
          <div className="absolute inset-0 bg-[#0d7ff2]/80" />
          <div className="relative z-10 flex flex-col items-start gap-6 p-12 text-white max-w-md">
            <div className="text-3xl font-bold">Quick Staff</div>
            <h1 className="text-4xl font-black leading-tight tracking-tight">
              Reset Your Password
            </h1>
            <p className="text-lg font-normal leading-relaxed opacity-90">
              Follow the steps to securely reset your account password and regain access.
            </p>

            {/* Step indicator on left panel */}
            <div className="flex flex-col gap-3 mt-4">
              {steps.map((s) => (
                <div key={s.num} className="flex items-center gap-3">
                  <div
                    className={`flex items-center justify-center size-8 rounded-full font-bold text-sm transition-all ${
                      step > s.num
                        ? 'bg-white text-[#0d7ff2]'
                        : step === s.num
                        ? 'bg-white/30 border-2 border-white text-white'
                        : 'bg-white/10 text-white/50'
                    }`}
                  >
                    {step > s.num ? '✓' : s.num}
                  </div>
                  <span className={`text-sm font-medium ${step === s.num ? 'text-white' : 'text-white/60'}`}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex w-full lg:w-1/2 items-center justify-center bg-[#f5f7f8] dark:bg-[#101922] p-6 sm:p-8">
          <div className="flex w-full max-w-md flex-col gap-8 py-10">

            {/* Header */}
            <div className="flex flex-col gap-1 text-center lg:text-left">
              {/* Mobile step indicator */}
              <div className="flex items-center justify-center lg:hidden gap-2 mb-4">
                {steps.map((s, i) => (
                  <React.Fragment key={s.num}>
                    <div className={`size-8 flex items-center justify-center rounded-full text-sm font-bold ${
                      step > s.num ? 'bg-[#0d7ff2] text-white' : step === s.num ? 'bg-[#0d7ff2]/20 text-[#0d7ff2] border-2 border-[#0d7ff2]' : 'bg-gray-200 text-gray-400'
                    }`}>
                      {step > s.num ? '✓' : s.num}
                    </div>
                    {i < steps.length - 1 && <div className={`h-0.5 w-8 ${step > s.num + 1 ? 'bg-[#0d7ff2]' : 'bg-gray-200'}`} />}
                  </React.Fragment>
                ))}
              </div>

              <h1 className="text-3xl font-bold text-[#111418] dark:text-[#f5f7f8]">
                {step === 1 && 'Forgot Password?'}
                {step === 2 && 'Enter Verification Code'}
                {step === 3 && 'Set New Password'}
              </h1>
              <p className="text-[#60758a] dark:text-[#a0b0c0]">
                {step === 1 && 'Enter your registered email to receive a reset code.'}
                {step === 2 && `We've generated a 6-digit code for ${email}.`}
                {step === 3 && 'Choose a strong password for your account.'}
              </p>
            </div>

            {/* ── Step 1: Email ── */}
            {step === 1 && (
              <form className="flex w-full flex-col gap-6" onSubmit={handleRequestOTP}>
                <label className="flex flex-col w-full">
                  <p className="text-sm font-medium pb-2 text-[#111418] dark:text-[#f5f7f8]">
                    Email Address
                  </p>
                  <div className="flex w-full flex-1 items-stretch rounded-lg">
                    <div className="flex items-center justify-center pl-4 pr-3 border border-r-0 border-[#dbe0e6] dark:border-[#344150] rounded-l-lg bg-white dark:bg-[#101922]">
                      <span className="material-symbols-outlined text-[#60758a] dark:text-[#a0b0c0] text-base">mail</span>
                    </div>
                    <input
                      type="email"
                      className="form-input flex w-full min-w-0 flex-1 rounded-r-lg text-[#111418] dark:text-[#f5f7f8] focus:outline-0 focus:ring-2 focus:ring-[#0d7ff2]/50 border border-[#dbe0e6] dark:border-[#344150] bg-white dark:bg-[#101922] h-12 placeholder:text-[#60758a] px-3 text-base border-l-0"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </label>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
                    <span className="material-symbols-outlined text-base">error</span>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center rounded-lg h-12 px-5 bg-[#0d7ff2] text-white text-base font-bold hover:bg-[#0d7ff2]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0d7ff2] transition-colors disabled:opacity-60"
                >
                  {loading ? 'Sending...' : 'Send Reset Code'}
                </button>

                <p className="text-center text-sm text-[#60758a] dark:text-[#a0b0c0]">
                  Remember your password?{' '}
                  <Link className="font-bold text-[#0d7ff2] hover:underline" to="/login">
                    Log In
                  </Link>
                </p>
              </form>
            )}

            {/* ── Step 2: OTP ── */}
            {step === 2 && (
              <form className="flex w-full flex-col gap-6" onSubmit={handleVerifyOTP}>

                {/* Dev hint box */}
                {otpHint && (
                  <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl">
                    <span className="material-symbols-outlined text-amber-500 flex-shrink-0">info</span>
                    <div>
                      <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">Development Mode</p>
                      <p className="text-sm text-amber-600 dark:text-amber-300 mt-0.5">
                        Your OTP code is: <span className="font-mono font-bold text-lg">{otpHint}</span>
                      </p>
                      <p className="text-xs text-amber-500 mt-1">In production, this code would be sent to your email.</p>
                    </div>
                  </div>
                )}

                <label className="flex flex-col w-full">
                  <p className="text-sm font-medium pb-2 text-[#111418] dark:text-[#f5f7f8]">
                    6-Digit Code
                  </p>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="form-input w-full rounded-lg text-[#111418] dark:text-[#f5f7f8] focus:outline-0 focus:ring-2 focus:ring-[#0d7ff2]/50 border border-[#dbe0e6] dark:border-[#344150] bg-white dark:bg-[#101922] h-14 px-4 text-center text-2xl font-mono font-bold tracking-[0.5em] placeholder:text-[#60758a]"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                  />
                  <p className="text-xs text-[#60758a] mt-2 text-center">Code expires in 10 minutes</p>
                </label>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
                    <span className="material-symbols-outlined text-base">error</span>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center rounded-lg h-12 px-5 bg-[#0d7ff2] text-white text-base font-bold hover:bg-[#0d7ff2]/90 transition-colors"
                >
                  Verify Code
                </button>

                <button
                  type="button"
                  onClick={() => { setStep(1); setError(''); setOtp(''); }}
                  className="text-sm text-[#60758a] hover:text-[#0d7ff2] transition-colors text-center hover:underline"
                >
                  ← Back / try a different email
                </button>
              </form>
            )}

            {/* ── Step 3: New Password ── */}
            {step === 3 && (
              <form className="flex w-full flex-col gap-6" onSubmit={handleResetPassword}>
                <label className="flex flex-col w-full">
                  <p className="text-sm font-medium pb-2 text-[#111418] dark:text-[#f5f7f8]">New Password</p>
                  <div className="flex w-full flex-1 items-stretch rounded-lg">
                    <div className="flex items-center justify-center pl-4 pr-3 border border-r-0 border-[#dbe0e6] dark:border-[#344150] rounded-l-lg bg-white dark:bg-[#101922]">
                      <span className="material-symbols-outlined text-[#60758a] text-base">lock</span>
                    </div>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="form-input flex w-full min-w-0 flex-1 text-[#111418] dark:text-[#f5f7f8] focus:outline-0 focus:ring-2 focus:ring-[#0d7ff2]/50 border border-[#dbe0e6] dark:border-[#344150] bg-white dark:bg-[#101922] h-12 placeholder:text-[#60758a] px-3 text-base border-l-0 border-r-0"
                      placeholder="Min. 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                    <div
                      className="flex items-center justify-center pr-4 pl-3 border border-l-0 border-[#dbe0e6] dark:border-[#344150] rounded-r-lg bg-white dark:bg-[#101922] cursor-pointer"
                      onClick={() => setShowPass(!showPass)}
                    >
                      <span className="material-symbols-outlined text-[#60758a] text-base">
                        {showPass ? 'visibility_off' : 'visibility'}
                      </span>
                    </div>
                  </div>
                </label>

                <label className="flex flex-col w-full">
                  <p className="text-sm font-medium pb-2 text-[#111418] dark:text-[#f5f7f8]">Confirm Password</p>
                  <div className="flex w-full flex-1 items-stretch rounded-lg">
                    <div className="flex items-center justify-center pl-4 pr-3 border border-r-0 border-[#dbe0e6] dark:border-[#344150] rounded-l-lg bg-white dark:bg-[#101922]">
                      <span className="material-symbols-outlined text-[#60758a] text-base">lock_reset</span>
                    </div>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="form-input flex w-full min-w-0 flex-1 text-[#111418] dark:text-[#f5f7f8] focus:outline-0 focus:ring-2 focus:ring-[#0d7ff2]/50 border border-[#dbe0e6] dark:border-[#344150] bg-white dark:bg-[#101922] h-12 placeholder:text-[#60758a] px-3 text-base border-l-0"
                      placeholder="Repeat your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </label>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
                    <span className="material-symbols-outlined text-base">error</span>
                    {error}
                  </div>
                )}

                {success && (
                  <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 dark:bg-green-900/20 rounded-lg px-3 py-3">
                    <span className="material-symbols-outlined text-base">check_circle</span>
                    {success} Redirecting to login...
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !!success}
                  className="flex w-full items-center justify-center rounded-lg h-12 px-5 bg-[#0d7ff2] text-white text-base font-bold hover:bg-[#0d7ff2]/90 transition-colors disabled:opacity-60"
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
