import { Link } from 'react-router-dom';
import { Shield, Activity, AlertTriangle, FileCheck, RotateCcw, BarChart3, ArrowRight, Check } from 'lucide-react';
import Button from '../../components/common/Button';
import './Landing.css';

const features = [
  { icon: Shield, title: 'API Gateway', desc: 'Secure and manage API traffic with centralized routing and access control.' },
  { icon: Activity, title: 'Reliability Monitoring', desc: 'Understand API health, uptime, and reliability scores at a glance.' },
  { icon: AlertTriangle, title: 'Anomaly Detection', desc: 'Detect unusual latency spikes, error rates, and timeout patterns automatically.' },
  { icon: FileCheck, title: 'Contract Monitoring', desc: 'Detect potentially breaking API response structure changes before they impact clients.' },
  { icon: RotateCcw, title: 'Request Replay', desc: 'Investigate failed API requests and simulate replays to diagnose issues.' },
  { icon: BarChart3, title: 'Developer Analytics', desc: 'Understand API traffic, performance trends, and usage patterns.' },
];

const metrics = [
  { value: '99.9%', label: 'Average Uptime' },
  { value: '<200ms', label: 'Median Latency' },
  { value: '50M+', label: 'Requests Monitored' },
  { value: '24/7', label: 'Anomaly Detection' },
];

const steps = [
  { num: '01', title: 'Connect Your APIs', desc: 'Register APIs and configure health checks in minutes.' },
  { num: '02', title: 'Monitor & Detect', desc: 'Real-time monitoring with automatic anomaly and incident detection.' },
  { num: '03', title: 'Diagnose & Resolve', desc: 'Investigate with logs, replay, and contract analysis tools.' },
];

const plans = [
  { name: 'Starter', price: '$0', period: '/month', features: ['Up to 3 APIs', 'Basic monitoring', '7-day retention', 'Email alerts'], cta: 'Get Started' },
  { name: 'Pro', price: '$49', period: '/month', features: ['Up to 25 APIs', 'Anomaly detection', '30-day retention', 'Incident center', 'Request replay'], cta: 'Start Free Trial', popular: true },
  { name: 'Enterprise', price: 'Custom', period: '', features: ['Unlimited APIs', 'Contract monitoring', '90-day retention', 'SSO & RBAC', 'Dedicated support'], cta: 'Contact Sales' },
];

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-logo">
            <Shield size={28} />
            <span>API Sentinel</span>
          </Link>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#pricing">Pricing</a>
            <Link to="/login">Sign In</Link>
            <Link to="/register"><Button size="sm">Get Started</Button></Link>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-inner">
          <span className="hero-badge">Developer Platform</span>
          <h1>Observe. Protect.<br />Understand your APIs.</h1>
          <p>Monitor API health, detect anomalies, and diagnose production failures from one developer platform.</p>
          <div className="hero-actions">
            <Link to="/register"><Button size="lg" icon={ArrowRight}>Get Started</Button></Link>
            <Link to="/login"><Button size="lg" variant="outline">Explore Demo</Button></Link>
          </div>
        </div>
      </section>

      <section className="metrics-bar">
        <div className="metrics-bar-inner">
          {metrics.map((m) => (
            <div key={m.label} className="metric-item">
              <strong>{m.value}</strong>
              <span>{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="section">
        <div className="section-inner">
          <h2>Everything you need for API reliability</h2>
          <p className="section-desc">A complete platform for monitoring, diagnosing, and protecting your APIs.</p>
          <div className="features-grid">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon"><Icon size={24} /></div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section section-alt">
        <div className="section-inner">
          <h2>How it works</h2>
          <p className="section-desc">Get started in three simple steps.</p>
          <div className="steps-grid">
            {steps.map((s) => (
              <div key={s.num} className="step-card">
                <span className="step-num">{s.num}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="section">
        <div className="section-inner">
          <h2>Simple, transparent pricing</h2>
          <p className="section-desc">Start free, scale as you grow.</p>
          <div className="pricing-grid">
            {plans.map((plan) => (
              <div key={plan.name} className={`pricing-card ${plan.popular ? 'popular' : ''}`}>
                {plan.popular && <span className="popular-badge">Most Popular</span>}
                <h3>{plan.name}</h3>
                <div className="pricing-price">
                  <strong>{plan.price}</strong>
                  <span>{plan.period}</span>
                </div>
                <ul>
                  {plan.features.map((f) => (
                    <li key={f}><Check size={16} /> {f}</li>
                  ))}
                </ul>
                <Link to="/register"><Button variant={plan.popular ? 'primary' : 'outline'} className="w-full">{plan.cta}</Button></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-inner">
          <h2>Ready to protect your APIs?</h2>
          <p>Join engineering teams who trust API Sentinel for reliability monitoring.</p>
          <Link to="/register"><Button size="lg">Start Monitoring Free</Button></Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Shield size={24} />
            <span>API Sentinel</span>
          </div>
          <p>&copy; 2026 API Sentinel. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
