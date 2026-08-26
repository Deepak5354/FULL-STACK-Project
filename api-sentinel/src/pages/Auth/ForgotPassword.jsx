import { useState } from 'react';
import { Link } from 'react-router-dom';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { validateEmail } from '../../utils/helpers';
import './Auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) { setError('Email is required'); return; }
    if (!validateEmail(email)) { setError('Invalid email address'); return; }

    setLoading(true);
    setTimeout(() => {
      setSent(true);
      setLoading(false);
    }, 800);
  };

  if (sent) {
    return (
      <div className="auth-card">
        <h2>Check your email</h2>
        <p className="auth-subtitle">We sent a password reset link to <strong>{email}</strong></p>
        <Link to="/login"><Button className="w-full">Back to sign in</Button></Link>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h2>Reset password</h2>
      <p className="auth-subtitle">Enter your email and we'll send you a reset link.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} placeholder="you@company.com" />
        <Button type="submit" className="w-full" loading={loading}>Send reset link</Button>
      </form>
      <p className="auth-footer">
        Remember your password? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
