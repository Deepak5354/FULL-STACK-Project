import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { useApp } from '../../hooks/useAppContext';
import './CreateAPI.css';

const STEPS = ['Basic Info', 'Configuration', 'Monitoring', 'Review'];

export default function CreateAPI() {
  const navigate = useNavigate();
  const { addApi, addToast } = useApp();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', description: '', category: 'Core',
    baseUrl: '', environment: 'production',
    healthCheckUrl: '/health', checkFrequency: '30s',
    latencyThreshold: '500', errorThreshold: '2',
    endpointPath: '/health', endpointMethod: 'GET',
  });
  const [errors, setErrors] = useState({});

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = 'API name is required';
      if (!form.description.trim()) e.description = 'Description is required';
    }
    if (step === 1) {
      if (!form.baseUrl.trim()) e.baseUrl = 'Base URL is required';
      if (!form.endpointPath.trim() || !form.endpointPath.startsWith('/')) e.endpointPath = 'Endpoint must start with /';
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = () => { if (validateStep()) setStep(step + 1); };
  const back = () => setStep(step - 1);

  const handleCreate = async () => {
    try {
      const createdApi = await addApi({
      name: form.name,
      description: form.description,
      category: form.category,
      baseUrl: form.baseUrl,
      environment: form.environment,
      version: 'v1',
      healthCheckUrl: form.healthCheckUrl,
      checkFrequency: form.checkFrequency,
      latencyThreshold: Number(form.latencyThreshold),
      errorThreshold: Number(form.errorThreshold),
        endpointPath: form.endpointPath,
        endpointMethod: form.endpointMethod,
      });
      addToast('API created successfully!');
      navigate(`/app/apis/${createdApi.id}`);
    } catch (error) {
      setErrors({ submit: error.message });
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Create API</h1>
        <p>Register a new API for monitoring.</p>
      </div>

      <div className="create-api-steps">
        {STEPS.map((s, i) => (
          <div key={s} className={`step-indicator ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <span className="step-num">{i + 1}</span>
            <span className="step-label">{s}</span>
          </div>
        ))}
      </div>

      <div className="create-api-form card">
        <div className="card-body">
          {step === 0 && (
            <>
              <Input label="API Name" value={form.name} onChange={update('name')} error={errors.name} placeholder="e.g. Payment API" />
              <Input label="Description" value={form.description} onChange={update('description')} error={errors.description} placeholder="What does this API do?" />
              <Select label="Category" value={form.category} onChange={update('category')} options={[
                { value: 'Core', label: 'Core' }, { value: 'Finance', label: 'Finance' },
                { value: 'Commerce', label: 'Commerce' }, { value: 'Security', label: 'Security' },
                { value: 'Data', label: 'Data' }, { value: 'Communication', label: 'Communication' },
              ]} />
            </>
          )}
          {step === 1 && (
            <>
              <Input label="Base URL" value={form.baseUrl} onChange={update('baseUrl')} error={errors.baseUrl} placeholder="https://api.example.com/v1" />
              <Select label="First endpoint method" value={form.endpointMethod} onChange={update('endpointMethod')} options={['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((value) => ({ value, label: value }))} />
              <Input label="First endpoint path" value={form.endpointPath} onChange={update('endpointPath')} error={errors.endpointPath} placeholder="/health" />
              <Select label="Environment" value={form.environment} onChange={update('environment')} options={[
                { value: 'production', label: 'Production' },
                { value: 'staging', label: 'Staging' },
                { value: 'sandbox', label: 'Sandbox' },
              ]} />
            </>
          )}
          {step === 2 && (
            <>
              <Input label="Health Check URL" value={form.healthCheckUrl} onChange={update('healthCheckUrl')} placeholder="/health" />
              <Select label="Check Frequency" value={form.checkFrequency} onChange={update('checkFrequency')} options={[
                { value: '15s', label: 'Every 15 seconds' },
                { value: '30s', label: 'Every 30 seconds' },
                { value: '60s', label: 'Every 60 seconds' },
              ]} />
              <Input label="Latency Threshold (ms)" type="number" value={form.latencyThreshold} onChange={update('latencyThreshold')} />
              <Input label="Error Threshold (%)" type="number" value={form.errorThreshold} onChange={update('errorThreshold')} />
            </>
          )}
          {step === 3 && (
            <div className="review-section">
              <h3>Review Configuration</h3>
              <dl className="review-list">
                <dt>Name</dt><dd>{form.name}</dd>
                <dt>Description</dt><dd>{form.description}</dd>
                <dt>Category</dt><dd>{form.category}</dd>
                <dt>Base URL</dt><dd className="mono">{form.baseUrl}</dd>
                <dt>Environment</dt><dd>{form.environment}</dd>
                <dt>Health Check</dt><dd className="mono">{form.healthCheckUrl}</dd>
                <dt>Check Frequency</dt><dd>{form.checkFrequency}</dd>
                <dt>Latency Threshold</dt><dd>{form.latencyThreshold} ms</dd>
                <dt>Error Threshold</dt><dd>{form.errorThreshold}%</dd>
              </dl>
            </div>
          )}
          {errors.submit && <p className="form-error">{errors.submit}</p>}
        </div>
        <div className="create-api-actions">
          {step > 0 && <Button variant="secondary" onClick={back}>Back</Button>}
          <div className="flex-1" />
          {step < 3 ? (
            <Button onClick={next}>Continue</Button>
          ) : (
            <Button onClick={handleCreate}>Create API</Button>
          )}
        </div>
      </div>
    </div>
  );
}
