import { BarChart3, Bell, BellRing, Blocks, BriefcaseBusiness, ChevronLeft, ChevronRight, CircleDollarSign, Database, Gauge, LogOut, Menu, PanelLeftClose, Settings2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import type { Role, TabId } from '../types';
import { Badge, IconButton } from './ui';

const tabs: { id: TabId; label: string; icon: typeof Gauge }[] = [
  { id: 'home', label: 'Home', icon: Gauge }, { id: 'dimensions', label: 'Dimensions', icon: Blocks }, { id: 'database', label: 'Database', icon: Database },
  { id: 'parameters', label: 'Parameters', icon: Settings2 }, { id: 'estimation', label: 'Estimation', icon: CircleDollarSign }, { id: 'projects', label: 'Projects', icon: BriefcaseBusiness }, { id: 'reports', label: 'Reports', icon: BarChart3 },
];
const allowed: Record<Role, TabId[]> = {
  Administrator: tabs.map((x) => x.id),
  'Cost Estimator': ['home', 'estimation', 'reports'],
  'Project Cost Controller': ['home', 'projects', 'reports'],
  'Project Planner': ['projects'],
};

export const PlatformShell = ({ children }: { children: React.ReactNode }) => {
  const { state, account, saveStatus, setTab, logout, patchState } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const visible = useMemo(() => tabs.filter((tab) => account && allowed[account.role].includes(tab.id)), [account]);
  const alerts = state.notifications.filter((x) => !x.dismissed);
  const activeEstimation = state.estimations.find((x) => x.id === state.activeEstimationId);
  const activeProject = state.projects.find((x) => x.id === state.activeProjectId);
  const topContext = account?.role === 'Administrator'
    ? <><span><strong>{state.projects.filter((x) => x.status === 'Executing').length}</strong> ongoing projects</span><span><strong>{state.projects.filter((x) => x.status === 'Bidding').length}</strong> bidding projects</span></>
    : account?.role === 'Cost Estimator'
      ? <><span><strong>{activeEstimation?.name ?? 'Estimation Library'}</strong></span>{activeEstimation && <><span>{activeEstimation.client}</span><span>Due {activeEstimation.bidDue}</span></>}</>
      : <><span><strong>{activeProject?.id}</strong> {activeProject?.name}</span><span>Load-out {activeProject?.loadoutDate}</span><span>{state.projectOperations[state.activeProjectId]?.requests.filter((x) => x.status === 'Pending').length ?? 0} requests pending</span></>;
  return <div className={`platform ${state.sidebarCollapsed ? 'platform--collapsed' : ''}`}>
    <button type="button" className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu /></button>
    {mobileOpen && <button type="button" className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'is-mobile-open' : ''}`}>
      <header className="sidebar__brand"><div className="brand-mark">PT</div>{!state.sidebarCollapsed && <div><strong>PTSC M&C</strong><span>Cost Management Suite</span></div>}<IconButton label="Close mobile navigation" onClick={() => setMobileOpen(false)}><X /></IconButton></header>
      <nav aria-label="Primary navigation">{visible.map((tab) => { const Icon = tab.icon; return <button type="button" key={tab.id} className={state.activeTab === tab.id ? 'is-active' : ''} onClick={() => { setTab(tab.id); setMobileOpen(false); }} aria-current={state.activeTab === tab.id ? 'page' : undefined}><Icon size={18} /><span>{tab.label}</span>{state.activeTab === tab.id && <ChevronRight size={14} />}</button>; })}</nav>
      <div className="sidebar__account"><div className="avatar">{account?.name.split(' ').slice(-2).map((x) => x[0]).join('')}</div>{!state.sidebarCollapsed && <div><strong>{account?.name}</strong><span>{account?.role}</span></div>}<IconButton label="Log out" onClick={logout}><LogOut size={17} /></IconButton></div>
      <button type="button" className="sidebar__collapse" onClick={() => patchState({ sidebarCollapsed: !state.sidebarCollapsed })}><PanelLeftClose size={16} /><span>Collapse</span>{state.sidebarCollapsed && <ChevronRight size={14} />}</button>
    </aside>
    <header className="topbar"><div className="topbar__context">{topContext}</div><div className="topbar__actions"><Badge tone={saveStatus === 'saved' ? 'green' : 'amber'}>{saveStatus === 'saved' ? 'All changes saved' : 'Saving…'}</Badge><div className="notification-anchor"><IconButton label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}>{alerts.length ? <BellRing size={19} /> : <Bell size={19} />}<span className="notification-count">{alerts.length}</span></IconButton>{notificationsOpen && <div className="notification-menu"><header><div><strong>Information Center</strong><span>{alerts.length} active alerts</span></div><button type="button" onClick={() => setNotificationsOpen(false)}><X size={16} /></button></header>{alerts.map((item) => <button key={item.id} type="button" className={`notification notification--${item.severity}`} onClick={() => patchState({ notifications: state.notifications.map((x) => x.id === item.id ? { ...x, dismissed: true } : x) })}><span /><div><strong>{item.title}</strong><p>{item.detail}</p><small>Dismiss alert</small></div></button>)}{!alerts.length && <div className="notification-empty">No active alerts.</div>}</div>}</div></div></header>
    <main className="workspace">{children}</main>
  </div>;
};
