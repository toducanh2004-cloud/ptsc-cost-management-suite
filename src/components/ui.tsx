import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useState } from 'react';
import type { NumericValue } from '../types';

export const Button = ({ children, variant = 'secondary', className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; className?: string }) => (
  <button className={`button button--${variant} ${className}`} {...props}>{children}</button>
);

export const IconButton = ({ label, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => (
  <button className="icon-button" aria-label={label} title={label} {...props}>{children}</button>
);

export const Field = ({ label, hint, children, className = '' }: { label: string; hint?: string; children: React.ReactNode; className?: string }) => (
  <label className={`field ${className}`}><span className="field__label">{label}</span>{children}{hint && <span className="field__hint">{hint}</span>}</label>
);

export const NumericInput = ({ value, onChange, suffix, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & { value: NumericValue; onChange: (value: NumericValue) => void; suffix?: string }) => (
  <span className="input-affix"><input {...props} type="number" value={value} onChange={(event) => onChange(event.target.value === '' ? '' : Number(event.target.value))} />{suffix && <span>{suffix}</span>}</span>
);

export const KpiCard = ({ label, value, sub, tone = 'teal', onClick }: { label: string; value: string; sub?: string; tone?: 'teal' | 'blue' | 'amber' | 'red' | 'green'; onClick?: () => void }) => (
  <button type="button" className={`kpi kpi--${tone} ${onClick ? 'is-clickable' : ''}`} onClick={onClick} disabled={!onClick}>
    <span className="kpi__label">{label}</span><strong>{value}</strong>{sub && <span className="kpi__sub">{sub}</span>}
  </button>
);

export const Badge = ({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'green' | 'amber' | 'red' | 'blue' | 'teal' }) => <span className={`badge badge--${tone}`}>{children}</span>;

export const Panel = ({ title, summary, children, defaultOpen = true, actions, className = '' }: { title: string; summary?: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean; actions?: React.ReactNode; className?: string }) => {
  const [open, setOpen] = useState(defaultOpen);
  return <section className={`panel ${className}`}>
    <header className="panel__header">
      <button type="button" className="panel__toggle" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}<span>{title}</span></button>
      <div className="panel__summary">{summary}{actions}</div>
    </header>
    {open && <div className="panel__body">{children}</div>}
  </section>;
};

export const Modal = ({ title, children, onClose, width = '720px' }: { title: string; children: React.ReactNode; onClose: () => void; width?: string }) => (
  <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} style={{ maxWidth: width }}>
      <header><h2>{title}</h2><IconButton label="Close" onClick={onClose}><X size={18} /></IconButton></header>
      <div className="modal__body">{children}</div>
    </div>
  </div>
);

export const EmptyState = ({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) => <div className="empty-state"><strong>{title}</strong><p>{detail}</p>{action}</div>;

export const SectionHeading = ({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: React.ReactNode }) => <div className="section-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="section-heading__actions">{actions}</div>}</div>;
