import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useApp } from '../../hooks/useAppContext';
import { validateEmail } from '../../utils/helpers';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register, addToast } = useApp();
  const navigate = useNavigate();

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email) newErrors.email = 'Email is required';
    else if (!validateEmail(form.email)) newErrors.email = 'Invalid email address';
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    register({ name: form.name, email: form.email, password: form.password })
      .then(() => {
        addToast('Account created successfully!');
        navigate('/app');
      })
      .catch((error) => setErrors({ submit: error.message }))
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-card">
      <h2>Create account</h2>
      <p className="auth-subtitle">Start monitoring your APIs in minutes.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <Input label="Name" value={form.name} onChange={update('name')} error={errors.name} placeholder="Your name" />
        <Input label="Email" type="email" value={form.email} onChange={update('email')} error={errors.email} placeholder="you@company.com" />
        <Input label="Password" type="password" value={form.password} onChange={update('password')} error={errors.password} placeholder="Min. 8 characters" />
        <Input label="Confirm Password" type="password" value={form.confirmPassword} onChange={update('confirmPassword')} error={errors.confirmPassword} placeholder="Repeat password" />
        {errors.submit && <p className="form-error">{errors.submit}</p>}
        <Button type="submit" className="w-full" loading={loading}>Create account</Button>
      </form>
      <p className="auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
