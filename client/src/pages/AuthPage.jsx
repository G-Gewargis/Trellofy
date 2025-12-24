import { useState } from 'react';
import { Link, useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
    const { mode } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { login, register, isAuthenticated, loading } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const isRegister = mode === 'register';
    const heading = isRegister ? 'Create an account' : 'Welcome back';
    const cta = isRegister ? 'Sign up' : 'Sign in';

    // Where to redirect after login
    const from = location.state?.from?.pathname || '/boards';

    // Redirect authenticated users away from auth pages
    if (!loading && isAuthenticated) {
        return <Navigate to="/boards" replace />;
    }

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
        setError(''); // Clear error when user types
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            if (isRegister) {
                if (!formData.name.trim()) {
                    throw new Error('Name is required');
                }
                await register(formData.email, formData.password, formData.name);
            } else {
                await login(formData.email, formData.password);
            }
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.message || 'Something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="mx-auto max-w-md space-y-6">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    {heading}
                </h1>
                <p className="mt-2 text-slate-500 dark:text-slate-400">
                    {isRegister ? 'Start organizing your projects today' : 'Sign in to continue to your boards'}
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-200 dark:border-slate-700"
            >
                {error && (
                    <div className="rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
                        {error}
                    </div>
                )}

                {isRegister && (
                    <label className="block">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Name</span>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
                            placeholder="Your name"
                            required
                        />
                    </label>
                )}

                <label className="block">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Email</span>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        placeholder="you@example.com"
                        required
                    />
                </label>

                <label className="block">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Password</span>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        placeholder="••••••••"
                        required
                        minLength={6}
                    />
                </label>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                    {submitting ? 'Please wait...' : cta}
                </button>
            </form>

            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                {isRegister ? 'Already have an account?' : "Need an account?"}{' '}
                <Link
                    to={isRegister ? '/auth/login' : '/auth/register'}
                    className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                >
                    {isRegister ? 'Sign in' : 'Create one'}
                </Link>
            </p>
        </section>
    );
}
