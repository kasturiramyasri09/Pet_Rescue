import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, registerAdmin } from '../api/authAPI';
import { useAuth } from '../context/AuthContext';
import PetImageSlider from '../components/PetImageSlider';

const RegisterOverlayContent = () => (
  <>
    <div>
      <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs uppercase tracking-[0.4em]">
        🐶 Future family
      </p>
      <h2 className="mt-6 text-3xl font-semibold leading-tight">"Every registration unlocks safer rescues."</h2>
      <p className="mt-4 text-sm text-white/80">
        Trusted access for citizens, NGOs, and adoption counselors with live verification and pre-vetted workflows.
      </p>
    </div>
    <div className="grid gap-4 rounded-2xl bg-white/10 p-4 text-sm backdrop-blur">
      <div>
        <p className="text-3xl font-bold text-[#FFF4E1]">12k+</p>
        <p className="text-white/80">Families on the platform</p>
      </div>
      <div>
        <p className="text-3xl font-bold text-[#FFF4E1]">75</p>
        <p className="text-white/80">Cities supported</p>
      </div>
    </div>
  </>
);

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState('user');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    address: '',
    pincode: '',
    password: '',
    confirmPassword: '',
    adminSecret: '',
    terms: false,
  });
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState({ loading: false, message: '', type: '' });

  const errors = useMemo(() => {
    const next = {};
    if (!formData.name.trim()) next.name = 'Full name is required.';
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (mode === 'user' && (!formData.age || Number.isNaN(Number(formData.age)) || Number(formData.age) <= 0)) {
      next.age = 'Please enter a valid age.';
    }
    if (mode === 'user' && !formData.address.trim()) {
      next.address = 'Address is required.';
    }
    if (
      mode === 'user' &&
      (!formData.pincode.trim() || !/^\d{6}$/.test(formData.pincode.trim()))
    ) {
      next.pincode = 'Enter a valid 6-digit PIN code.';
    }
    if (!formData.password || formData.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (formData.confirmPassword !== formData.password) {
      next.confirmPassword = 'Passwords must match.';
    }
    if (mode === 'user' && (!formData.phone.trim() || formData.phone.trim().length < 8)) {
      next.phone = 'Phone number is required.';
    }
    if (mode === 'admin' && !formData.adminSecret.trim()) {
      next.adminSecret = 'Admin secret is required.';
    }
    if (!formData.terms) next.terms = 'You must accept the Terms & Conditions.';
    return next;
  }, [formData, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      phone: true,
      age: true,
      address: true,
      pincode: true,
      password: true,
      confirmPassword: true,
      adminSecret: true,
      terms: true,
    });
    if (Object.keys(errors).length) return;
    setStatus({ loading: true, message: '', type: '' });

    try {
      const endpoint = mode === 'admin' ? registerAdmin : registerUser;
      const payload =
        mode === 'admin'
          ? {
              name: formData.name.trim(),
              email: formData.email.trim(),
              password: formData.password,
              adminSecret: formData.adminSecret.trim(),
            }
          : {
              name: formData.name.trim(),
              email: formData.email.trim(),
              password: formData.password,
              phone: formData.phone.trim(),
              age: Number(formData.age) || undefined,
              address: formData.address.trim(),
              pincode: formData.pincode.trim(),
            };

      const data = await endpoint(payload);
      const token = data.token || data.accessToken || data.access_token;
      if (!token) {
        throw new Error('Registration successful but no token returned.');
      }

      const resolvedRole = data.role || mode;
      const profile = data.user || data.admin || {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: resolvedRole,
      };

      login({ token, profile, role: resolvedRole });

      setStatus({
        loading: false,
        message: 'Registration successful! Redirecting...',
        type: 'success',
      });

      setTimeout(() => {
        if (resolvedRole === 'admin') {
          navigate('/admin-dashboard', { replace: true });
        } else {
          navigate('/user-dashboard', { replace: true });
        }
      }, 600);
    } catch (error) {
      const errorMessage = error?.message || error?.error || 'Registration failed. Please try again.';
      setStatus({ loading: false, message: errorMessage, type: 'error' });
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16 bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF]">
      <div className="absolute inset-8 rounded-3xl border border-white/60 bg-white/30 blur-3xl" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 lg:flex-row">
        <div className="order-2 w-full rounded-[32px] bg-white/85 p-6 shadow-[0_30px_60px_rgba(12,91,85,0.12)] backdrop-blur lg:order-1 lg:w-3/5 lg:p-10 login-fade">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.4em] text-[#1A8D84] font-semibold">PetRescue</p>
            <h1 className="text-4xl font-bold text-[#0C2B2C]">Create your account</h1>
            <p className="mt-2 text-[#4A5562]">Join thousands of rescuers and adopters safeguarding every animal story.</p>
          </div>

          {/* User/Admin Tabs */}
          <div className="mb-6 flex gap-2 rounded-2xl bg-[#F5FBF9] p-1">
            <button
              type="button"
              onClick={() => setMode('user')}
              className={`flex-1 rounded-xl px-4 py-2 font-semibold transition ${
                mode === 'user'
                  ? 'bg-[#1A8D84] text-white shadow'
                  : 'text-[#4A5562] hover:text-[#0C2B2C]'
              }`}
            >
              User Register
            </button>
            <button
              type="button"
              onClick={() => setMode('admin')}
              className={`flex-1 rounded-xl px-4 py-2 font-semibold transition ${
                mode === 'admin'
                  ? 'bg-[#1A8D84] text-white shadow'
                  : 'text-[#4A5562] hover:text-[#0C2B2C]'
              }`}
            >
              Admin Register
            </button>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit} noValidate aria-live="polite">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.name && errors.name ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                  }`}
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  required
                  aria-invalid={touched.name && !!errors.name}
                />
                {touched.name && errors.name && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.email && errors.email ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                  }`}
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                  required
                  aria-invalid={touched.email && !!errors.email}
                />
                {touched.email && errors.email && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              {mode === 'user' ? (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="phone">
                      Phone
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                        touched.phone && errors.phone ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                      }`}
                      value={formData.phone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                      onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                      required
                      aria-invalid={touched.phone && !!errors.phone}
                    />
                    {touched.phone && errors.phone && (
                      <p className="mt-1 text-sm text-[#C24141]" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="age">
                      Age
                    </label>
                    <input
                      id="age"
                      type="number"
                      min="1"
                      className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                        touched.age && errors.age ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                      }`}
                      value={formData.age}
                      onChange={(e) => setFormData((prev) => ({ ...prev, age: e.target.value }))}
                      onBlur={() => setTouched((prev) => ({ ...prev, age: true }))}
                      required
                      aria-invalid={touched.age && !!errors.age}
                    />
                    {touched.age && errors.age && (
                      <p className="mt-1 text-sm text-[#C24141]" role="alert">
                        {errors.age}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="address">
                      Address
                    </label>
                    <textarea
                      id="address"
                      rows={3}
                      className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                        touched.address && errors.address ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                      }`}
                      value={formData.address}
                      onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                      onBlur={() => setTouched((prev) => ({ ...prev, address: true }))}
                      required
                      aria-invalid={touched.address && !!errors.address}
                    />
                    {touched.address && errors.address && (
                      <p className="mt-1 text-sm text-[#C24141]" role="alert">
                        {errors.address}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="pincode">
                      PIN Code
                    </label>
                    <input
                      id="pincode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                        touched.pincode && errors.pincode ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                      }`}
                      value={formData.pincode}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          pincode: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      onBlur={() => setTouched((prev) => ({ ...prev, pincode: true }))}
                      required
                      aria-invalid={touched.pincode && !!errors.pincode}
                    />
                    {touched.pincode && errors.pincode && (
                      <p className="mt-1 text-sm text-[#C24141]" role="alert">
                        {errors.pincode}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="adminSecret">
                    Admin Secret Key
                  </label>
                  <input
                    id="adminSecret"
                    type="password"
                    className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                      touched.adminSecret && errors.adminSecret ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                    }`}
                    value={formData.adminSecret}
                    onChange={(e) => setFormData((prev) => ({ ...prev, adminSecret: e.target.value }))}
                    onBlur={() => setTouched((prev) => ({ ...prev, adminSecret: true }))}
                    required
                    aria-invalid={touched.adminSecret && !!errors.adminSecret}
                  />
                  {touched.adminSecret && errors.adminSecret && (
                    <p className="mt-1 text-sm text-[#C24141]" role="alert">
                      {errors.adminSecret}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.password && errors.password ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                  }`}
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  required
                  aria-invalid={touched.password && !!errors.password}
                />
                {touched.password && errors.password && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.confirmPassword && errors.confirmPassword ? 'border-[#E17878]' : 'border-[#E3E7E6]'
                  }`}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
                  required
                  aria-invalid={touched.confirmPassword && !!errors.confirmPassword}
                />
                {touched.confirmPassword && errors.confirmPassword && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>
            <label className="flex items-start gap-3 rounded-2xl border border-[#E3E7E6] bg-white/70 px-4 py-3 text-sm text-[#4A5562] shadow-inner">
              <input
                type="checkbox"
                className={`mt-1 rounded border-[#B7C4C1] text-[#1A8D84] focus:ring-[#1A8D84] ${
                  touched.terms && errors.terms ? 'border-[#E17878]' : ''
                }`}
                checked={formData.terms}
                onChange={(e) => setFormData((prev) => ({ ...prev, terms: e.target.checked }))}
                onBlur={() => setTouched((prev) => ({ ...prev, terms: true }))}
                required
              />
              <span>
                I agree to the{' '}
                <button type="button" className="font-semibold text-[#1A8D84] underline-offset-4 hover:underline">
                  Terms & Conditions
                </button>
              </span>
            </label>
            {touched.terms && errors.terms && (
              <p className="text-sm text-[#C24141]" role="alert">
                {errors.terms}
              </p>
            )}
            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-2xl bg-[#1A8D84] px-4 py-3 font-semibold text-white shadow-lg shadow-[#1A8D84]/30 transition hover:-translate-y-0.5 hover:bg-[#15766E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#95DED6]"
              disabled={status.loading}
            >
              {status.loading && (
                <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white/60 border-t-white" />
              )}
              {status.loading ? 'Creating account...' : 'Register'}
            </button>
            {status.message && (
              <p
                className={`rounded-2xl px-4 py-3 text-sm ${
                  status.type === 'error' ? 'bg-[#FEECEC] text-[#B42318]' : 'bg-[#E6F6F2] text-[#0C5B55]'
                }`}
              >
                {status.message}
              </p>
            )}
            <p className="text-center text-sm text-[#4A5562]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#1A8D84] underline-offset-4 hover:underline">
                Login
              </Link>
            </p>
          </form>
        </div>
        <div className="order-1 w-full lg:order-2 lg:w-2/5">
          <PetImageSlider overlayContent={<RegisterOverlayContent />} />
        </div>
      </div>
    </div>
  );
};

export default Register;



