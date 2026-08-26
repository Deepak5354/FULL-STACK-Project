import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useApp } from '../../hooks/useAppContext';
import { validateEmail } from '../../utils/helpers';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, addToast } = useApp();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!email) newErrors.email = 'Email is required';
    else if (!validateEmail(email)) newErrors.email = 'Invalid email address';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    login(email, password)
      .then(() => {
        addToast('Welcome back!');
        navigate('/app');
      })
      .catch((error) => setErrors({ submit: error.message }))
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-card">
      <h2>Sign in</h2>
      <p className="auth-subtitle">Enter your credentials to access your dashboard.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@company.com" />
        <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} placeholder="••••••••" />
        {errors.submit && <p className="form-error">{errors.submit}</p>}
        <div className="auth-forgot">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <Button type="submit" className="w-full" loading={loading}>Sign in</Button>
      </form>
      <p className="auth-footer">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
