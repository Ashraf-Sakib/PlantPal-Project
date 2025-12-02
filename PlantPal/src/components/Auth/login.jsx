import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Leaf, Mail, Lock, AlertCircle, Loader } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!form.email || !form.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    const result = await login(form.email, form.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 animate-fade-in" style={{ marginBottom: 'var(--space-phi-xl)' }}>
          {/* Logo size follows golden ratio: 80px * 1.618 ≈ 130px container */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-600 to-emerald-600 rounded-2xl mb-4 shadow-lg transform hover:scale-110 transition-transform duration-300" style={{ marginBottom: 'var(--space-phi-md)' }}>
            <Leaf className="w-12 h-12 text-white" />
          </div>
          <h1 className="font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent" style={{ fontSize: 'var(--text-phi-lg)', lineHeight: 'var(--golden-ratio)' }}>Plant Pal</h1>
          <p className="text-gray-600 mt-2" style={{ fontSize: 'var(--text-phi-sm)', marginTop: 'var(--space-phi-xs)' }}>Welcome back! Please login to your account</p>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 animate-slide-up" style={{ padding: 'var(--space-phi-lg)', borderRadius: 'var(--space-phi-md)' }}>
          <h2 className="font-bold text-gray-800" style={{ fontSize: 'var(--text-phi-md)', marginBottom: 'var(--space-phi-md)' }}>Login</h2>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700" style={{ marginBottom: 'var(--space-phi-md)', padding: 'var(--space-phi-sm)', gap: 'var(--space-phi-xs)', borderRadius: 'var(--space-phi-xs)' }}>
              <AlertCircle className="w-5 h-5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-phi-md)' }}>
            <div>
              <label className="block text-sm font-medium text-gray-700" style={{ marginBottom: 'var(--space-phi-xs)' }}>
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input-field"
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700" style={{ marginBottom: 'var(--space-phi-xs)' }}>
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input-field"
                  disabled={loading}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ marginTop: 'var(--space-phi-md)', gap: 'var(--space-phi-xs)' }}
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          <div className="text-center" style={{ marginTop: 'var(--space-phi-md)' }}>
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-green-600 hover:text-green-700 font-semibold hover:underline transition-all">
                Register here
              </Link>
            </p>
          </div>

          <div className="pt-4 border-t border-gray-200 text-center text-xs text-gray-500" style={{ marginTop: 'var(--space-phi-md)', paddingTop: 'var(--space-phi-md)' }}>
            🌱 Track, Water, and Grow with Plant Pal
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;