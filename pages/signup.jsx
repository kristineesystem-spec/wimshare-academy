import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    fullName: '',
    country: '',
    password: '',
    confirmPassword: '',
  });
  const [verificationCode, setVerificationCode] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (step === 1) {
        // Validate email and password
        if (!formData.email || !formData.fullName || !formData.country) {
          setError('Please fill in all fields');
          setLoading(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        if (formData.password.length < 8) {
          setError('Password must be at least 8 characters');
          setLoading(false);
          return;
        }

        // Send signup request
        const response = await axios.post('/api/auth/signup', {
          email: formData.email,
          fullName: formData.fullName,
          country: formData.country,
          password: formData.password,
        });

        if (response.data.success) {
          setStep(2);
        } else {
          setError(response.data.message || 'Signup failed');
        }
      } else if (step === 2) {
        // Verify email
        if (!verificationCode || verificationCode.length !== 6) {
          setError('Please enter a valid 6-digit code');
          setLoading(false);
          return;
        }

        const response = await axios.post('/api/auth/verify-email', {
          email: formData.email,
          verificationCode,
        });

        if (response.data.success) {
          router.push('/login?verified=true');
        } else {
          setError(response.data.message || 'Verification failed');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-wimshare-background via-white to-wimshare-secondary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-wimshare-primary mb-2">
            Wimshare Academy
          </h1>
          <p className="text-gray-600">Join our learning community</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {step === 1 ? (
            <form onSubmit={handleSignup}>
              <h2 className="text-2xl font-bold text-wimshare-dark mb-6">Create Account</h2>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-wimshare-dark mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-wimshare-dark mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition"
                    placeholder="Your Name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-wimshare-dark mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition"
                    placeholder="Your Country"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-wimshare-dark mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-wimshare-dark mb-2">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-wimshare-primary to-wimshare-secondary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
              >
                {loading ? 'Creating Account...' : 'Continue'}
              </button>

              <p className="text-center text-sm text-gray-600 mt-4">
                Already have an account?{' '}
                <Link href="/login" className="text-wimshare-primary font-semibold hover:underline">
                  Login
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup}>
              <h2 className="text-2xl font-bold text-wimshare-dark mb-2">Verify Email</h2>
              <p className="text-gray-600 text-sm mb-6">
                We sent a 6-digit code to {formData.email}
              </p>

              <div className="mb-6">
                <label className="block text-sm font-medium text-wimshare-dark mb-2">
                  Verification Code
                </label>
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => {
                    setVerificationCode(e.target.value.slice(0, 6));
                    setError('');
                  }}
                  maxLength="6"
                  className="w-full px-4 py-3 text-center text-2xl tracking-widest border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition font-mono"
                  placeholder="000000"
                  required
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-wimshare-primary to-wimshare-secondary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify Email'}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full mt-3 text-wimshare-primary font-semibold py-2 hover:bg-wimshare-background rounded-lg transition"
              >
                Back
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          Created by Kristine Mae Vencio © 2026
        </p>
      </div>
    </div>
  );
}
