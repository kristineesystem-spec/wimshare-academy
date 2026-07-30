import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (step === 1) {
        if (!email || !password) {
          setError('Please enter email and password');
          setLoading(false);
          return;
        }

        const response = await axios.post('/api/auth/login', {
          email,
          password,
        });

        if (response.data.success) {
          setStep(2);
        } else {
          setError(response.data.message || 'Login failed');
        }
      } else if (step === 2) {
        if (!verificationCode || verificationCode.length !== 6) {
          setError('Please enter a valid 6-digit code');
          setLoading(false);
          return;
        }

        const response = await axios.post('/api/auth/verify-login', {
          email,
          verificationCode,
        });

        if (response.data.success) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('userId', response.data.userId);
          router.push('/dashboard');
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
          <p className="text-gray-600">Continue your learning journey</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {step === 1 ? (
            <form onSubmit={handleLogin}>
              <h2 className="text-2xl font-bold text-wimshare-dark mb-6">Login</h2>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-wimshare-dark mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    className="w-full px-4 py-2 border-2 border-wimshare-secondary/30 rounded-lg focus:outline-none focus:border-wimshare-primary transition"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-wimshare-dark mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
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
                {loading ? 'Logging in...' : 'Continue'}
              </button>

              <p className="text-center text-sm text-gray-600 mt-4">
                Don't have an account?{' '}
                <Link href="/signup" className="text-wimshare-primary font-semibold hover:underline">
                  Sign up
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleLogin}>
              <h2 className="text-2xl font-bold text-wimshare-dark mb-2">Verify Email</h2>
              <p className="text-gray-600 text-sm mb-6">
                We sent a 6-digit code to {email}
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
