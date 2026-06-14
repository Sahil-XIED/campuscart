// campuscart-frontend/src/pages/Register.jsx

import { useState }             from 'react';
import { Link, useNavigate }    from 'react-router-dom';
import { useForm }              from 'react-hook-form';
import { useAuth }              from '../context/AuthContext';
import { authAPI }              from '../api/auth.api';

const Register = () => {
  const { login }             = useAuth();
  const navigate              = useNavigate();
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.register({
        name:     data.name,
        email:    data.email,
        password: data.password,
        college:  data.college,
      });
      login(res.data.data.user, res.data.data.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <h1 className="text-2xl font-medium text-gray-900 mb-1">Create your account</h1>
          <p className="text-sm text-gray-500">Join the campus marketplace</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 text-sm
                          rounded-lg px-4 py-3 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Full name
            </label>
            <input
              type="text"
              placeholder="Rahul Sharma"
              className={`input-field ${errors.name ? 'border-red-300' : ''}`}
              {...register('name', {
                required:  'Name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' },
              })}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              placeholder="you@college.edu"
              className={`input-field ${errors.email ? 'border-red-300' : ''}`}
              {...register('email', {
                required: 'Email is required',
                pattern:  { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* College */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              College / University
            </label>
            <input
              type="text"
              placeholder="IIT Delhi"
              className="input-field"
              {...register('college')}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="Min 6 characters with a number"
              className={`input-field ${errors.password ? 'border-red-300' : ''}`}
              {...register('password', {
                required:  'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
                pattern:   { value: /\d/, message: 'Must contain at least one number' },
              })}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Confirm password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className={`input-field ${errors.confirmPassword ? 'border-red-300' : ''}`}
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (val) =>
                  val === watch('password') || 'Passwords do not match',
              })}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5 text-sm mt-2"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;