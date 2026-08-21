import { ArrowRight, BarChart3, CheckCircle2, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { Button } from './ui';

export const LoginScreen = () => {
  const { state, login } = useApp();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!login(username, password)) setError('Username or password is incorrect. Use a demo account below.');
  };
  return <main className="login-screen">
    <section className="login-brand">
      <div className="brand-mark brand-mark--large">PT</div>
      <span className="eyebrow eyebrow--light">PTSC M&C · Enterprise Cost Intelligence</span>
      <h1>Control every cost.<br /><em>Price every possibility.</em></h1>
      <p>A unified workspace for EPC estimation, benchmarks, project controls and management reporting.</p>
      <div className="login-features">
        <div><CheckCircle2 /><span><strong>One source of truth</strong>Master data, rates and references stay connected.</span></div>
        <div><BarChart3 /><span><strong>Commercial clarity</strong>Live A/B gross-up, benchmark and scenarios.</span></div>
        <div><ShieldCheck /><span><strong>Role-aware control</strong>Every workspace respects operating responsibility.</span></div>
      </div>
      <small>LOCAL PROTOTYPE · Synthetic demonstration data only</small>
    </section>
    <section className="login-panel">
      <form onSubmit={submit}>
        <div className="login-title"><span className="eyebrow">Secure workspace</span><h2>Welcome back</h2><p>Sign in to continue to Cost Management Suite.</p></div>
        <label><span>Username</span><input autoFocus value={username} onChange={(e) => { setUsername(e.target.value); setError(''); }} /></label>
        <label><span>Password</span><div className="password-field"><LockKeyhole size={16} /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        {error && <div className="alert alert--error">{error}</div>}
        <Button variant="primary" className="login-submit" type="submit">Sign in <ArrowRight size={17} /></Button>
      </form>
      <div className="demo-accounts"><div className="demo-accounts__head"><strong>Demo access</strong><span>Select an account to autofill</span></div>{state.accounts.map((account) => <button type="button" key={account.id} onClick={() => { setUsername(account.username); setPassword(account.password); setError(''); }}><span className={`role-dot role-dot--${account.role.toLowerCase().replaceAll(' ', '-')}`} /><span><strong>{account.role}</strong><small>{account.username} / {account.password}</small></span><ArrowRight size={14} /></button>)}</div>
    </section>
  </main>;
};
