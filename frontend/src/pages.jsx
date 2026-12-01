import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Activity, ArrowDownRight, ArrowUpRight, BellRing, CalendarClock, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, CreditCard, Download, Edit3, Eye, EyeOff, Film, FolderOpen, Gauge, Grid2X2, Lightbulb, ListFilter, LoaderCircle, LockKeyhole, Mail, MoreHorizontal, Music2, Plus, Search, Settings2, ShieldCheck, Sparkles, Trash2, TrendingDown, TrendingUp, Wallet, X } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { addBillingCycle, annualCost, categoryPalette, dateLabel, daysUntil, duplicateGroups, isActive, money, monthlyCost, nextRenewalDate, renewalDatesInMonth, reviewSuggestions } from './data';
import { EmptyState, PageHeading, PanelHeading, ServiceMark, StatCard, getFirstName } from './components/ui';
import { authApi, paymentsApi, usersApi } from './api';

const PrimaryButton = ({ children, className = '', ...props }) => <button className={`button button-primary ${className}`} {...props}>{children}</button>;
const SecondaryButton = ({ children, className = '', ...props }) => <button className={`button button-secondary ${className}`} {...props}>{children}</button>;
const activeOnly = (items) => items.filter(isActive);
const dateInputValue = (date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');
const dayBefore = (value) => {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() - 1);
  return dateInputValue(date);
};

export function AuthPage({ mode, profile, setProfile, setSignedIn }) {
  const navigate = useNavigate();
  const isRegister = mode === 'register';
  const [name, setName] = useState(isRegister ? '' : profile.name);
  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetWorking, setResetWorking] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const submitPasswordReset = async (event) => {
    event.preventDefault();
    setResetMessage('');
    if (newPassword.length < 8) {
      setResetMessage('Use at least 8 characters for the new password.');
      return;
    }
    setResetWorking(true);
    try {
      await authApi.resetPassword({ email: resetEmail.trim(), new_password: newPassword });
      setResetMessage('Password updated. You can now sign in.');
      setNewPassword('');
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;
      setResetMessage(typeof detail === 'string' ? detail : 'Could not reset your password.');
    } finally {
      setResetWorking(false);
    }
  };
  const submit = (event) => {
    event.preventDefault(); setError('');
    if (password.length < 8) { setError('Use at least 8 characters for your password.'); return; }
    if (isRegister && !name.trim()) { setError('Please enter your name.'); return; }
    setWorking(true);
    (async () => {
      try {
        if (isRegister) {
          await authApi.register({ name: name.trim(), email: email.trim(), password });
        }
        const loginResponse = await authApi.login({ email: email.trim(), password });
        localStorage.setItem('subtrack.access_token', loginResponse.data.access_token);
        const meResponse = await authApi.me();
        setProfile({ name: meResponse.data.name, email: meResponse.data.email });
        setSignedIn(true);
        navigate('/');
      } catch (requestError) {
        localStorage.removeItem('subtrack.access_token');
        setSignedIn(false);
        const detail = requestError.response?.data?.detail;
        setError(typeof detail === 'string' ? detail : 'Authentication failed. Please try again.');
      } finally {
        setWorking(false);
      }
    })();
  };
  return <div className="auth-page">
    <aside className="auth-visual"><Link to="/" className="brand-mark"><span className="mark-icon"><Activity size={18} strokeWidth={2.6} /></span><span>subtrack</span></Link><div className="auth-visual-copy"><p className="eyebrow">A LITTLE MORE CLARITY</p><h1>Make your<br />money <em>make sense.</em></h1><p>Keep the small monthly things from becoming big annual surprises.</p><div className="auth-mini-card"><div className="auth-mini-icon"><TrendingDown size={17} /></div><div><span>Recurring spend visibility</span><strong>All in one place</strong></div><span className="mini-spark">↗</span></div></div><span className="auth-copyright">© 2026 SubTrack</span></aside>
    <main className="auth-content"><div className="auth-form-wrap"><div className="auth-mobile-brand"><Link to="/" className="brand-mark"><span className="mark-icon"><Activity size={18} /></span><span>subtrack</span></Link></div><div className="auth-heading"><span className="auth-kicker">{isRegister ? 'START YOUR FREE WORKSPACE' : 'WELCOME BACK'}</span><h2>{isRegister ? 'Create your account' : 'Sign in to SubTrack'}</h2><p>{isRegister ? 'Get your recurring spending under control.' : 'Your subscriptions are right where you left them.'}</p></div>
      <form className="auth-form" onSubmit={submit}>
        {isRegister && <label className="field-label">Full name<div className="input-icon"><Activity size={16} /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" autoComplete="name" required /></div></label>}
        <label className="field-label">Email address<div className="input-icon"><Mail size={16} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></div></label>
        <label className="field-label">Password<div className="input-icon"><LockKeyhole size={16} /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={isRegister ? 'new-password' : 'current-password'} required /><button type="button" className="reveal-button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
        {!isRegister && <div className="auth-options"><label className="check-label"><input type="checkbox" defaultChecked /> Remember me</label><button type="button" className="text-button" onClick={() => { setResetEmail(email); setResetMessage(''); setResetOpen(true); }}>Forgot password?</button></div>}
        {error && <div className="form-error" role="alert">{error}</div>}
        <button type="submit" className="button button-primary auth-submit" disabled={working}>{working ? <><LoaderCircle className="spin" size={17} /> Opening your workspace…</> : isRegister ? 'Create account' : 'Sign in'}<span>→</span></button>
      </form>
      <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to SubTrack?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      <p className="auth-terms">By continuing, you agree to our Terms and Privacy Policy.</p>
    </div></main>
    {resetOpen && <div className="modal-backdrop" onClick={() => setResetOpen(false)}><div className="confirm-modal" onClick={(event) => event.stopPropagation()}><span className="confirm-icon"><LockKeyhole size={20} /></span><h2>Reset your password</h2><p>Enter your account email and a new password.</p><form className="auth-form" onSubmit={submitPasswordReset}><label className="field-label">Email address<input className="text-input" type="email" value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} required /></label><label className="field-label">New password<input className="text-input" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={128} autoComplete="new-password" required /></label>{resetMessage && <div className={resetMessage.includes('updated') ? 'form-info' : 'form-error'} role="alert">{resetMessage}</div>}<div className="confirm-actions"><SecondaryButton type="button" onClick={() => setResetOpen(false)}>Close</SecondaryButton><button className="button button-primary" type="submit" disabled={resetWorking}>{resetWorking ? 'Updating…' : 'Update password'}</button></div></form></div></div>}
  </div>;
}

export function DashboardPage({ subscriptions, profile }) {
  const navigate = useNavigate();
  const active = activeOnly(subscriptions);
  const monthly = active.reduce((total, item) => total + monthlyCost(item), 0);
  const spendingTrend = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    return {
      month: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date),
      amount: monthly,
    };
  });
  const renewals = active.map((item) => ({ ...item, nextDate: nextRenewalDate(item) })).filter((s) => daysUntil(s.nextDate) <= 30).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  const categories = Object.entries(active.reduce((obj, item) => { obj[item.category] = (obj[item.category] || 0) + monthlyCost(item); return obj; }, {})).map(([name, value]) => ({ name, value }));
  const reviewItems = reviewSuggestions(active);
  return <>
    <PageHeading eyebrow={new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()} title={`Good morning, ${getFirstName(profile.name)}.`} description="Here's what's happening with your recurring spend." action={<Link className="button button-primary" to="/subscriptions/new"><Plus size={17} /> Add subscription</Link>} />
    <div className="stat-grid"><StatCard label="Monthly spend" value={money(monthly, subscriptions[0]?.currency || 'USD')} change="Live" trend="up" detail="from all active plans" icon={Wallet} tint="mint" /><StatCard label="Active subscriptions" value={active.length} change={`${subscriptions.length} total`} trend="up" detail="across your account" icon={CreditCard} tint="lavender" /><StatCard label="Annual projection" value={money(monthly * 12, subscriptions[0]?.currency || 'USD')} change="On track" trend="down" detail="based on active plans" icon={TrendingUp} tint="amber" /><StatCard label="Next renewal" value={renewals[0] ? dateLabel(renewals[0].nextDate) : '—'} change={renewals[0]?.name || 'No renewals'} trend="down" detail={renewals[0] ? `${daysUntil(renewals[0].nextDate)} days from now` : 'looking good'} icon={CalendarClock} tint="coral" /></div>
    <div className="dashboard-grid">
      <section className="panel spend-panel"><PanelHeading title="Spending overview" subtitle="Your monthly subscription spend over time" action={<button className="select-lite" onClick={() => navigate('/analytics')}>Last 6 months <ChevronDown size={14} /></button>} /><div className="spend-legend"><span><i className="legend-dot mint-dot" /> Total spend</span><span className="legend-insight"><ArrowUpRight size={13} /> Live monthly spend</span></div><div className="chart-wrap area-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={spendingTrend} margin={{ left: -18, right: 10, top: 14, bottom: 0 }}><defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#76aa92" stopOpacity={0.25} /><stop offset="90%" stopColor="#76aa92" stopOpacity={0.015} /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 5" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `$${v}`} /><Tooltip formatter={(v) => [money(v), 'Spend']} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--text)', fontSize: 12 }} /><Area type="monotone" dataKey="amount" stroke="#628d79" strokeWidth={2.5} fill="url(#spendFill)" activeDot={{ r: 5, fill: '#628d79', stroke: 'var(--surface)', strokeWidth: 3 }} /></AreaChart></ResponsiveContainer></div></section>
      <section className="panel category-panel"><PanelHeading title="By category" subtitle="Monthly equivalent" action={<button className="subtle-icon" aria-label="Category details" onClick={() => navigate('/analytics')}><MoreHorizontal size={18} /></button>} />{categories.length ? <><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categories} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="92%" paddingAngle={4} stroke="none">{categories.map((item) => <Cell key={item.name} fill={categoryPalette[item.name] || categoryPalette.Other} />)}</Pie><Tooltip formatter={(v) => money(v)} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer><div className="donut-center"><span>Monthly</span><strong>{money(monthly)}</strong></div></div><div className="category-legend">{categories.slice(0, 4).map((item) => <div className="category-legend-row" key={item.name}><span><i style={{ background: categoryPalette[item.name] || categoryPalette.Other }} />{item.name}</span><b>{money(item.value)}</b></div>)}</div></> : <EmptyState title="No active plans" description="Add a subscription to see where your money goes." />}</section>
      <section className="panel renewals-panel"><PanelHeading title="Coming up next" subtitle="Renewals in the next 30 days" action={<Link className="text-link" to="/calendar">View calendar <ChevronRight size={15} /></Link>} />{renewals.length ? <div className="renewal-list">{renewals.slice(0, 4).map((item) => <div className="renewal-row" key={item.id}><ServiceMark item={item} /><div className="renewal-name"><strong>{item.name}</strong><span>{item.category}</span></div><span className="renewal-date">{daysUntil(item.nextDate) === 0 ? 'Today' : dateLabel(item.nextDate)}</span><strong className="renewal-amount">{money(item.amount, item.currency)}</strong></div>)}</div> : <EmptyState title="No renewals coming up" description="You have a little breathing room this month." />}</section>
      <section className="panel insights-panel"><PanelHeading title="A little nudge" subtitle="A smart check-in for your subscriptions" /><div className="insight-feature"><span className="insight-badge"><Sparkles size={16} /></span><div><strong>{reviewItems.length ? `${reviewItems.length} subscription${reviewItems.length === 1 ? '' : 's'} could use a check-in` : 'You’re up to date'}</strong><p>{reviewItems.length ? `${reviewItems.slice(0, 2).map((item) => item.name).join(' and ')} ${reviewItems.length === 1 ? 'has' : 'have'} not been reviewed in over 60 days. Take a look to make sure ${reviewItems.length === 1 ? 'it still' : 'they still'} earns its place.` : 'All your subscriptions have had a recent review. Nice work staying on top of things.'}</p><Link to="/subscriptions" className="text-link">Review subscriptions <ChevronRight size={15} /></Link></div></div><div className="insight-foot"><Lightbulb size={15} /> Based on your review dates, not usage tracking.</div></section>
    </div>
  </>;
}

export function SubscriptionsPage({ subscriptions, setSubscriptions, updateSubscription, removeSubscription, searchText, setNotice, loading, error }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(searchText);
  const [category, setCategory] = useState('All categories');
  const [status, setStatus] = useState('All statuses');
  const [deleteItem, setDeleteItem] = useState(null);
  const [menuFor, setMenuFor] = useState(null);
  const [paymentItem, setPaymentItem] = useState(null);
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentWorking, setPaymentWorking] = useState(false);
  useEffect(() => setQuery(searchText), [searchText]);
  const categories = [...new Set(subscriptions.map((s) => s.category))];
  const duplicates = duplicateGroups(subscriptions);
  const filtered = subscriptions.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase()) && (category === 'All categories' || item.category === category) && (status === 'All statuses' || item.status === status));
  const togglePause = async (item) => {
    const nextStatus = item.status === 'Paused' ? 'Active' : 'Paused';
    try {
      await updateSubscription(item.id, { ...item, status: nextStatus });
      setNotice(`${item.name} ${nextStatus === 'Paused' ? 'paused' : 'reactivated'}.`);
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;
      setNotice(typeof detail === 'string' ? detail : 'Could not update this subscription.');
    }
    setMenuFor(null);
  };
  const openPaymentForm = (item) => {
    const dueDate = nextRenewalDate(item);
    if (!dueDate) {
      setNotice('Add a valid next payment date before recording a payment.');
      setMenuFor(null);
      return;
    }
    const today = dateInputValue(new Date());
    setPaymentItem(item);
    setPaymentDate(today < dueDate ? today : dayBefore(dueDate));
    setPaymentError('');
    setMenuFor(null);
  };
  const submitPayment = async (event) => {
    event.preventDefault();
    const dueDate = paymentItem ? nextRenewalDate(paymentItem) : '';
    if (!paymentItem || !dueDate || !paymentDate || paymentDate >= dueDate) {
      setPaymentError('Choose a payment date before the next renewal date.');
      return;
    }
    setPaymentWorking(true);
    setPaymentError('');
    try {
      await paymentsApi.create({
        subscription_id: paymentItem.id,
        amount: paymentItem.amount,
        payment_date: paymentDate,
        status: 'Paid',
      });
      setNotice(`${paymentItem.name} payment recorded for ${dateLabel(paymentDate)}. The renewal date was not changed.`);
      setPaymentItem(null);
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;
      setPaymentError(typeof detail === 'string' ? detail : 'Could not record this payment. Please try again.');
    } finally {
      setPaymentWorking(false);
    }
  };
  const remove = async () => {
    try {
      await removeSubscription(deleteItem.id);
      setNotice(`${deleteItem.name} removed from your subscriptions.`);
    } catch {
      setNotice('Could not remove this subscription.');
    }
    setDeleteItem(null);
  };
  return <>
    <PageHeading eyebrow="YOUR RECURRING SPEND" title="Subscriptions" description="Keep track of the services you pay for, all in one place." action={<Link className="button button-primary" to="/subscriptions/new"><Plus size={17} /> Add subscription</Link>} />
    {loading && <section className="panel"><div className="popover-empty">Loading subscriptions…</div></section>}
    {error && <section className="panel"><div className="form-error" role="alert">{error}</div></section>}
    <div className="subscription-overview"><div><span className="overview-label">Monthly equivalent</span><strong>{money(activeOnly(subscriptions).reduce((sum, item) => sum + monthlyCost(item), 0))}</strong></div><div className="overview-divider" /><div><span className="overview-label">Active</span><strong>{activeOnly(subscriptions).length}<small> / {subscriptions.length} total</small></strong></div><div className="overview-divider" /><div><span className="overview-label">Paused</span><strong>{subscriptions.filter((s) => s.status === 'Paused').length}</strong></div><div className="overview-note"><span className="mini-note-icon"><ShieldCheck size={16} /></span><span>All your recurring plans,<br /><b>under control.</b></span></div></div>
    {duplicates.length > 0 && <section className="panel form-info"><strong>Possible duplicate services:</strong> {duplicates.map((group) => group.map((item) => item.name).join(' + ')).join('; ')}. Review before cancelling; SubTrack does not infer that they are the same plan.</section>}
    <section className="panel subscription-panel"><div className="subscription-toolbar"><div><h2>All subscriptions <span className="table-count">{filtered.length}</span></h2><p>Search by service or category and filter by lifecycle status.</p></div><div className="table-controls"><label className="table-search"><Search size={15} /><input placeholder="Search services..." value={query} onChange={(e) => { setQuery(e.target.value); setSearchText(e.target.value); }} /><button aria-label="Clear search" onClick={() => { setQuery(''); setSearchText(''); }}><X size={13} /></button></label><label className="select-wrap"><ListFilter size={14} /><select value={category} onChange={(e) => setCategory(e.target.value)}><option>All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={13} /></label><label className="select-wrap status-select"><select value={status} onChange={(e) => setStatus(e.target.value)}><option>All statuses</option><option>Active</option><option>Paused</option><option>Cancelled</option></select><ChevronDown size={13} /></label></div></div>
      {filtered.length ? <div className="table-scroll"><table className="subscriptions-table"><thead><tr><th>SERVICE</th><th>CATEGORY</th><th>AMOUNT</th><th>BILLING</th><th>NEXT PAYMENT</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><div className="table-service"><ServiceMark item={item} /><span><strong>{item.name}</strong><small>Added {dateLabel(item.startDate)}</small></span></div></td><td><span className="category-pill"><i style={{ background: categoryPalette[item.category] || categoryPalette.Other }} />{item.category}</span></td><td><strong className="table-amount">{money(item.amount, item.currency)}</strong><small className="amount-cycle">per {item.cycle.toLowerCase().replace('ly', '')}</small></td><td>{item.cycle}</td><td><span className="next-date">{dateLabel(item.nextDate)}</span><small className="days-label">{daysUntil(item.nextDate) < 0 ? 'Date passed' : daysUntil(item.nextDate) === 0 ? 'Due today' : `${daysUntil(item.nextDate)} days`}</small></td><td><span className={`status-pill ${item.status.toLowerCase()}`}><i />{item.status}</span></td><td><div className="row-action-wrap"><button className="subtle-icon row-menu-trigger" aria-label={`Actions for ${item.name}`} onClick={() => setMenuFor(menuFor === item.id ? null : item.id)}><MoreHorizontal size={18} /></button>{menuFor === item.id && <div className="row-menu"><button onClick={() => { navigate(`/subscriptions/${item.id}/edit`); setMenuFor(null); }}><Edit3 size={14} /> Edit plan</button>{item.status === 'Active' && <><button onClick={() => openPaymentForm(item)}><CreditCard size={14} /> Record early payment</button><button onClick={() => togglePause(item)}><Clock3 size={14} /> Pause plan</button></>}{item.status === 'Paused' && <button onClick={() => togglePause(item)}><Clock3 size={14} /> Resume plan</button>}<button className="danger-action" onClick={() => { setDeleteItem(item); setMenuFor(null); }}><Trash2 size={14} /> Remove</button></div>}</div></td></tr>)}</tbody></table></div> : <EmptyState icon={Search} title="No subscriptions found" description={subscriptions.length ? 'Try adjusting your search or filters.' : 'Add your first subscription to start tracking recurring spend.'} action={subscriptions.length ? <SecondaryButton onClick={() => { setQuery(''); setCategory('All categories'); setStatus('All statuses'); }}>Clear filters</SecondaryButton> : <Link className="button button-primary" to="/subscriptions/new"><Plus size={16} /> Add subscription</Link>} />}
    </section>
    <div className="privacy-note"><ShieldCheck size={15} /> Subscription data is stored in Google Sheets. Payment amount and date may be recorded; SubTrack does not process payments or collect payment credentials.</div>
    {deleteItem && <div className="modal-backdrop" onClick={() => setDeleteItem(null)}><div className="confirm-modal" onClick={(e) => e.stopPropagation()}><span className="confirm-icon"><Trash2 size={20} /></span><h2>Remove {deleteItem.name}?</h2><p>This removes the subscription from Google Sheets.</p><div className="confirm-actions"><SecondaryButton onClick={() => setDeleteItem(null)}>Keep subscription</SecondaryButton><button className="button button-danger" onClick={remove}>Remove</button></div></div></div>}
    {paymentItem && <div className="modal-backdrop" onClick={() => { if (!paymentWorking) setPaymentItem(null); }}><div className="confirm-modal" onClick={(event) => event.stopPropagation()}><span className="confirm-icon"><CreditCard size={20} /></span><h2>Record an early payment</h2><p>For <b>{paymentItem.name}</b>, next renewal {dateLabel(nextRenewalDate(paymentItem))}. This only logs the payment; it does not charge you or change the renewal date.</p><form className="auth-form" onSubmit={submitPayment}><label className="field-label">Amount<input className="text-input" value={money(paymentItem.amount, paymentItem.currency)} readOnly /></label><label className="field-label">Payment date<input className="text-input" type="date" value={paymentDate} max={dayBefore(nextRenewalDate(paymentItem))} onChange={(event) => setPaymentDate(event.target.value)} required /></label>{paymentError && <div className="form-error" role="alert">{paymentError}</div>}<div className="confirm-actions"><SecondaryButton type="button" onClick={() => setPaymentItem(null)} disabled={paymentWorking}>Cancel</SecondaryButton><button className="button button-primary" type="submit" disabled={paymentWorking}>{paymentWorking ? 'Recording…' : 'Record payment'}</button></div></form></div></div>}
  </>;
}

export function SubscriptionFormPage({ subscriptions, createSubscription, updateSubscription, setNotice }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = subscriptions.find((item) => item.id === id);
  const todayDate = new Date();
  const today = [
    todayDate.getFullYear(),
    String(todayDate.getMonth() + 1).padStart(2, '0'),
    String(todayDate.getDate()).padStart(2, '0'),
  ].join('-');
  const [form, setForm] = useState(existing || {
    name: '',
    category: 'Entertainment',
    amount: '',
    currency: 'INR',
    cycle: 'Monthly',
    startDate: today,
    nextDate: addBillingCycle(today, 'Monthly'),
    status: 'Active',
    lastReviewed: today,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const update = (field, value) => setForm((current) => {
    const next = { ...current, [field]: value };
    if (field === 'startDate') next.nextDate = addBillingCycle(value, current.cycle);
    if (field === 'cycle') next.nextDate = addBillingCycle(current.startDate, value);
    return next;
  });
  const save = (event) => {
    event.preventDefault(); setError('');
    if (Number(form.amount) <= 0) { setError('Enter an amount greater than zero.'); return; }
    if (form.nextDate < form.startDate) { setError('Next payment must be on or after the start date.'); return; }
    setSaving(true);
    const item = { ...form, amount: Number(form.amount), id: existing?.id, color: existing?.color || '#608872', initials: existing?.initials || form.name.trim().slice(0, 1).toUpperCase() };
    (async () => {
      try {
        if (existing) await updateSubscription(id, item);
        else await createSubscription(item);
        setNotice(`${item.name} ${existing ? 'updated' : 'added'} successfully.`);
        navigate('/subscriptions');
      } catch (requestError) {
        const detail = requestError.response?.data?.detail;
        setError(typeof detail === 'string' ? detail : 'Could not save this subscription.');
        setSaving(false);
      }
    })();
  };
  if (id && !existing) return <><PageHeading eyebrow="SUBSCRIPTIONS" title="Plan not found" description="This item may have been removed or belongs to another account." action={<Link to="/subscriptions" className="button button-secondary">Back to subscriptions</Link>} /><section className="panel form-panel"><EmptyState title="We couldn't find that plan" description="Return to your subscriptions to choose another item." action={<Link to="/subscriptions" className="button button-primary">View subscriptions</Link>} /></section></>;
  return <>
    <PageHeading eyebrow="SUBSCRIPTIONS / DETAILS" title={existing ? 'Edit subscription' : 'Add a subscription'} description={existing ? `Update the details for ${existing.name}.` : 'Add a recurring expense to your workspace.'} action={<Link to="/subscriptions" className="button button-quiet"><X size={16} /> Cancel</Link>} />
    <div className="form-layout"><form className="panel subscription-form" onSubmit={save}>
      <div className="form-section"><div className="form-section-heading"><span className="step-number">01</span><div><h2>Service details</h2><p>Tell us what you're subscribed to.</p></div></div>
        <div className="form-grid"><label className="field-label span-two">Service name <span className="required-mark">*</span><input className="text-input" required maxLength={70} placeholder="e.g. Spotify Premium" value={form.name} onChange={(e) => update('name', e.target.value)} /></label><label className="field-label">Category<select className="text-input" value={form.category} onChange={(e) => update('category', e.target.value)}>{['Entertainment', 'Music', 'Software', 'Productivity', 'Storage', 'Utilities', 'Health & fitness', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></label><label className="field-label">Status<select className="text-input" value={form.status} onChange={(e) => update('status', e.target.value)}><option>Active</option><option>Paused</option><option>Cancelled</option></select></label></div>
      </div>
      <div className="form-section"><div className="form-section-heading"><span className="step-number">02</span><div><h2>Billing details</h2><p>Set the amount and billing frequency.</p></div></div>
        <div className="form-grid"><label className="field-label">Price <span className="required-mark">*</span><div className="price-field"><span>₹</span><input type="number" min="0.01" step="0.01" required className="text-input" placeholder="0.00" value={form.amount} onChange={(e) => update('amount', e.target.value)} /><span className="currency-label">INR</span></div></label><label className="field-label">Billing cycle<select className="text-input" value={form.cycle} onChange={(e) => update('cycle', e.target.value)}>{['Weekly', 'Monthly', 'Quarterly', 'Half-yearly', 'Yearly'].map((item) => <option key={item}>{item}</option>)}</select></label></div>
      </div>
      <div className="form-section last-section"><div className="form-section-heading"><span className="step-number">03</span><div><h2>Dates & reminders</h2><p>Keep your next renewal on your radar.</p></div></div>
        <div className="form-grid"><label className="field-label">Start date<input type="date" className="text-input" value={form.startDate} onChange={(e) => update('startDate', e.target.value)} required /></label><label className="field-label">Next payment date<input type="date" className="text-input" value={form.nextDate} onChange={(e) => update('nextDate', e.target.value)} required /></label><label className="field-label span-two">Last reviewed <span className="optional-mark">Optional</span><input type="date" className="text-input" value={form.lastReviewed} onChange={(e) => update('lastReviewed', e.target.value)} /><span className="field-hint">A reminder to check that the plan is still useful to you.</span></label></div>
      </div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-footer"><span><ShieldCheck size={15} /> Saved to Google Sheets.</span><div><Link to="/subscriptions" className="button button-quiet">Cancel</Link><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : <><Check size={16} /> {existing ? 'Save changes' : 'Add subscription'}</>}</button></div></div>
    </form><aside className="form-aside"><div className="form-tip"><span className="tip-icon"><Lightbulb size={18} /></span><h3>Keep the small things visible.</h3><p>Seeing all your plans together can help you spot duplicates and make calmer spending decisions.</p></div><div className="form-aside-line"><CalendarDays size={17} /><span><b>Never miss a renewal</b><small>Your upcoming payments show up on the renewal calendar.</small></span></div><div className="form-aside-line"><Gauge size={17} /><span><b>Understand your spend</b><small>We'll translate yearly prices to a monthly equivalent.</small></span></div></aside></div>
  </>;
}

export function AnalyticsPage({ subscriptions }) {
  const active = activeOnly(subscriptions);
  const monthly = active.reduce((total, item) => total + monthlyCost(item), 0);
  const annual = active.reduce((total, item) => total + annualCost(item), 0);
  const spendingTrend = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    return {
      month: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date),
      amount: monthly,
    };
  });
  const categories = Object.entries(active.reduce((obj, item) => { obj[item.category] = (obj[item.category] || 0) + monthlyCost(item); return obj; }, {})).map(([name, value]) => ({ name, value, fill: categoryPalette[name] || categoryPalette.Other })).sort((a, b) => b.value - a.value);
  const expensive = [...active].sort((a, b) => monthlyCost(b) - monthlyCost(a)).slice(0, 5);
  const topShare = categories[0]?.value && monthly ? Math.round(categories[0].value / monthly * 100) : 0;
  const reviews = reviewSuggestions(active);
  const duplicates = duplicateGroups(active);
  const potentialSavings = reviews.reduce((sum, item) => sum + annualCost(item), 0);
  return <>
    <PageHeading eyebrow="YOUR MONEY, IN CONTEXT" title="Analytics" description="Understand where your recurring spend is heading." action={<button className="button button-secondary" onClick={() => window.print()}><Download size={16} /> Export report</button>} />
    <div className="analytics-overview"><div><span className="overview-label">Estimated yearly spend</span><strong>{money(annual)}</strong><small>Schedule estimate; not recorded payments</small></div><div><span className="overview-label">Monthly average</span><strong>{money(monthly)}</strong><small>{active.length} active plans included</small></div><div><span className="overview-label">Largest category</span><strong>{categories[0]?.name || '—'}</strong><small>{topShare}% of monthly spend</small></div><div className="analytics-mark"><TrendingUp size={21} /><span>Small recurring choices add up.<br /><b>Now you can see how.</b></span></div></div>
    <div className="analytics-grid"><section className="panel trend-panel"><PanelHeading title="Spending trend" subtitle="Monthly subscription spend · last 6 months" action={<span className="chart-unit">Local / month</span>} /><div className="chart-wrap analytics-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={spendingTrend} margin={{ left: -18, right: 8, top: 16, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 5" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} /><Tooltip formatter={(v) => [money(v), 'Spend']} cursor={{ fill: 'var(--surface-soft)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--text)', fontSize: 12 }} /><Bar dataKey="amount" radius={[5, 5, 0, 0]}>{spendingTrend.map((row, i) => <Cell key={row.month} fill={i === spendingTrend.length - 1 ? '#648d79' : 'var(--chart-muted)'} />)}</Bar></BarChart></ResponsiveContainer></div><div className="chart-summary"><span><i className="legend-dot mint-dot" />This month</span><b>{money(monthly)} <small>from active plans</small></b></div></section>
      <section className="panel analytics-category"><PanelHeading title="Category breakdown" subtitle="Your monthly equivalent by category" />{categories.length ? <><div className="analytics-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categories} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="91%" paddingAngle={4} stroke="none">{categories.map((item) => <Cell key={item.name} fill={item.fill} />)}</Pie><Tooltip formatter={(v) => money(v)} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer><div className="donut-center"><span>Total / month</span><strong>{money(monthly)}</strong></div></div><div className="analytics-category-list">{categories.map((item) => <div className="category-legend-row" key={item.name}><span><i style={{ background: item.fill }} />{item.name}</span><div><b>{money(item.value)}</b><small>{monthly ? Math.round(item.value / monthly * 100) : 0}%</small></div></div>)}</div></> : <EmptyState title="Nothing to chart yet" description="Add active subscriptions to see your breakdown." />}</section>
      <section className="panel expensive-panel"><PanelHeading title="Highest monthly impact" subtitle="Ranked by monthly equivalent" /><div className="impact-list">{expensive.map((item, index) => <div className="impact-row" key={item.id}><span className="impact-rank">0{index + 1}</span><ServiceMark item={item} /><span className="impact-name"><b>{item.name}</b><small>{item.category}</small></span><div className="impact-bar"><i style={{ width: `${Math.max(8, monthly ? monthlyCost(item) / monthlyCost(expensive[0] || item) * 100 : 0)}%`, background: categoryPalette[item.category] || categoryPalette.Other }} /></div><strong>{money(monthlyCost(item))}<small> / mo</small></strong></div>)}</div></section>
      <section className="panel savings-panel"><span className="savings-spark"><Sparkles size={18} /></span><h2>Save with awareness</h2><p>Your biggest category is <b>{categories[0]?.name || 'not set'}</b>, at <b>{topShare}%</b> of monthly recurring spend. Take a quick look for plans you no longer need.</p><div className="savings-callout"><span><Lightbulb size={15} />Potential annual savings</span><b>{money(potentialSavings)}<small> if every overdue plan is cancelled</small></b></div><p className="muted-caption">{reviews.length} plan{reviews.length === 1 ? '' : 's'} need a review. {duplicates.length ? `${duplicates.length} possible duplicate service group${duplicates.length === 1 ? '' : 's'} found.` : 'No duplicate service names found.'}</p><Link className="text-link" to="/subscriptions">Review subscriptions <ChevronRight size={15} /></Link><p className="muted-caption">Estimate only; no payment records are created and review dates do not indicate actual usage.</p></section>
    </div>
  </>;
}

const dayKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function CalendarPage({ subscriptions }) {
  const [visibleMonth, setVisibleMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });
  const [selected, setSelected] = useState(dayKey(new Date()));
  const active = activeOnly(subscriptions);
  const first = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const gridStart = new Date(first); gridStart.setDate(first.getDate() - offset);
  const cells = Array.from({ length: 42 }, (_, i) => { const day = new Date(gridStart); day.setDate(gridStart.getDate() + i); return day; });
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(visibleMonth);
  const visibleItems = renewalDatesInMonth(active, visibleMonth.getFullYear(), visibleMonth.getMonth()).sort((a, b) => a.renewalDate.localeCompare(b.renewalDate));
  const renewalMap = visibleItems.reduce((map, item) => { (map[item.renewalDate] ||= []).push(item); return map; }, {});
  const selectedItems = renewalMap[selected] || [];
  const moveMonth = (amount) => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1));
  const goToday = () => { const now = new Date(); setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(dayKey(now)); };
  return <>
    <PageHeading eyebrow="STAY A STEP AHEAD" title="Renewal calendar" description="A clear view of what's coming up and when." action={<Link className="button button-primary" to="/subscriptions/new"><Plus size={17} /> Add subscription</Link>} />
    <div className="calendar-summary"><div className="calendar-summary-icon"><CalendarClock size={18} /></div><span><b>{visibleItems.length} estimated renewal{visibleItems.length === 1 ? '' : 's'}</b> this month</span><span className="summary-amount">{money(visibleItems.reduce((sum, item) => sum + item.amount, 0))} <small>scheduled</small></span></div>
    <div className="calendar-layout"><section className="panel month-panel"><div className="month-toolbar"><div><h2>{monthName}</h2><span>Renewals at a glance</span></div><div className="month-actions"><button className="button button-quiet today-button" onClick={goToday}>Today</button><button className="icon-button" aria-label="Previous month" onClick={() => moveMonth(-1)}><ChevronLeft size={18} /></button><button className="icon-button" aria-label="Next month" onClick={() => moveMonth(1)}><ChevronRight size={18} /></button></div></div><div className="calendar-grid"><div className="weekday-row">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <span key={day}>{day}</span>)}</div><div className="calendar-cells">{cells.map((day) => { const key = dayKey(day); const items = renewalMap[key] || []; const inMonth = day.getMonth() === visibleMonth.getMonth(); return <button key={key} className={`calendar-day ${inMonth ? '' : 'outside'} ${key === selected ? 'selected' : ''} ${key === dayKey(new Date()) ? 'today' : ''} ${items.length ? 'has-renewals' : ''}`} onClick={() => setSelected(key)} aria-label={`${new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(day)}${items.length ? `, ${items.length} renewal${items.length > 1 ? 's' : ''}` : ''}`}><span className="day-number">{day.getDate()}</span>{items.slice(0, 2).map((item) => <span key={item.id} className="calendar-event" title={`${item.name} · ${money(item.amount)}`}><i style={{ background: item.color }} />{item.name}</span>)}{items.length > 2 && <span className="more-events">+{items.length - 2} more</span>}{items.length > 0 && <span className="mobile-event-dot" />}</button>; })}</div></div><div className="calendar-legend"><span><i className="legend-dot mint-dot" /> Upcoming renewal</span><span><i className="legend-outline" /> Today</span><span>Dates are based on the schedule you entered.</span></div></section>
      <aside className="panel day-detail-panel"><div className="detail-date"><span className="detail-date-kicker">SELECTED DATE</span><strong>{new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(`${selected}T00:00:00`))}</strong><span>{new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(`${selected}T00:00:00`))}</span></div><div className="detail-divider" /><div className="detail-list-heading"><b>{selectedItems.length ? `${selectedItems.length} renewal${selectedItems.length === 1 ? '' : 's'}` : 'No renewals'}</b>{selectedItems.length > 0 && <span>{money(selectedItems.reduce((sum, item) => sum + item.amount, 0))}</span>}</div>{selectedItems.length ? selectedItems.map((item) => <div className="detail-service" key={`${item.id}-${item.renewalDate}`}><ServiceMark item={item} /><span><b>{item.name}</b><small>{item.category} · {item.cycle.toLowerCase()} · estimated</small></span><strong>{money(item.amount, item.currency)}</strong></div>) : <div className="day-empty"><span><CalendarDays size={20} /></span><p>Nothing scheduled for this day.</p><button className="text-link" onClick={() => moveMonth(1)}>Look at next month <ChevronRight size={14} /></button></div>}<div className="calendar-reminder"><span className="reminder-icon"><BellRing size={15} /></span><p><b>Heads up</b><br />Renewal dates are reminders only. Payments are not processed by SubTrack.</p></div><Link className="text-link detail-link" to="/subscriptions">Manage subscriptions <ChevronRight size={15} /></Link></aside></div>
    <section className="panel upcoming-month-panel"><PanelHeading title="This month's renewals" subtitle="Active schedules, estimated from your next payment date" action={<span className="small-count">{visibleItems.length} upcoming</span>} />{visibleItems.length ? <div className="upcoming-month-list">{visibleItems.map((item) => <div className="upcoming-month-row" key={`${item.id}-${item.renewalDate}`}><span className="upcoming-date-box"><b>{new Date(`${item.renewalDate}T00:00:00`).getDate()}</b><small>{new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(`${item.renewalDate}T00:00:00`))}</small></span><ServiceMark item={item} /><span className="upcoming-name"><b>{item.name}</b><small>{item.category}</small></span><span className="upcoming-cycle">{item.cycle}</span><b className="upcoming-price">{money(item.amount, item.currency)}</b><Link to={`/subscriptions/${item.id}/edit`} className="subtle-icon" aria-label={`Edit ${item.name}`}><Edit3 size={15} /></Link></div>)}</div> : <EmptyState title="A quiet month" description="No active renewals are scheduled for this month." action={<Link className="button button-secondary" to="/subscriptions/new"><Plus size={15} /> Add a subscription</Link>} />}</section>
  </>;
}

const defaultPreferences = { renewalReminders: true, monthlySummary: true, reviewNudges: false };

export function SettingsPage({ profile, setProfile, theme, setTheme, subscriptions, refreshSubscriptions, setNotice }) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [preferences, setPreferences] = useState(() => { try { return { ...defaultPreferences, ...JSON.parse(localStorage.getItem('subtrack.preferences') || '{}') }; } catch { return defaultPreferences; } });
  const [saved, setSaved] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const saveProfile = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      const meResponse = await usersApi.me();
      const user = meResponse.data?.[0];
      if (!user?.user_id) throw new Error('Could not identify the current user.');
      const updateResponse = await usersApi.update(user.user_id, { name: name.trim() });
      setProfile({ name: updateResponse.data.name, email: updateResponse.data.email });
      setEmail(updateResponse.data.email);
      setSaved(true);
      setNotice('Settings saved.');
      window.setTimeout(() => setSaved(false), 2200);
    } catch (requestError) {
      const detail = requestError.response?.data?.detail;
      setNotice(typeof detail === 'string' ? detail : 'Could not save your profile.');
    }
  };
  const updatePreference = (key) => { const next = { ...preferences, [key]: !preferences[key] }; setPreferences(next); localStorage.setItem('subtrack.preferences', JSON.stringify(next)); setNotice('Notification preferences updated.'); };
  const exportData = () => { const rows = [['Service', 'Category', 'Amount', 'Currency', 'Billing cycle', 'Start date', 'Next payment', 'Status', 'Last reviewed'], ...subscriptions.map((s) => [s.name, s.category, s.amount, s.currency, s.cycle, s.startDate, s.nextDate, s.status, s.lastReviewed])]; const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const a = document.createElement('a'); a.href = url; a.download = 'subtrack-subscriptions.csv'; a.click(); URL.revokeObjectURL(url); setNotice('Your CSV export has been downloaded.'); };
  const resetData = async () => { await refreshSubscriptions(); localStorage.removeItem('subtrack.preferences'); setPreferences(defaultPreferences); setResetConfirm(false); setNotice('Workspace data refreshed from Google Sheets.'); };
  return <>
    <PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="Manage your workspace preferences and account." />
    <div className="settings-layout"><nav className="settings-nav"><a href="#account" className="active"><Activity size={16} /> Account</a><a href="#appearance"><Sun size={16} /> Appearance</a><a href="#notifications"><BellRing size={16} /> Notifications</a><a href="#data"><FolderOpen size={16} /> Data & privacy</a></nav><div className="settings-content">
      <section id="account" className="panel settings-section"><div className="settings-section-title"><div><h2>Profile information</h2><p>Update how your account appears in SubTrack.</p></div><span className="settings-section-icon"><Activity size={17} /></span></div><form className="settings-form" onSubmit={saveProfile}><label className="field-label">Full name<input className="text-input" value={name} onChange={(e) => setName(e.target.value)} required /></label><label className="field-label">Email address<input className="text-input" type="email" value={email} readOnly /></label><div className="settings-submit"><span>{saved && <><Check size={14} /> Saved just now</>}</span><button className="button button-primary">Save changes</button></div></form></section>
      <section id="appearance" className="panel settings-section"><div className="settings-section-title"><div><h2>Appearance</h2><p>Choose how SubTrack looks on this device.</p></div><span className="settings-section-icon"><Sun size={17} /></span></div><div className="appearance-options"><button className={`appearance-choice ${theme === 'light' ? 'chosen' : ''}`} onClick={() => setTheme('light')}><span className="theme-preview preview-light"><i /><i /><i /></span><span><b>Light</b><small>Clean and bright</small></span>{theme === 'light' && <Check size={16} />}</button><button className={`appearance-choice ${theme === 'dark' ? 'chosen' : ''}`} onClick={() => setTheme('dark')}><span className="theme-preview preview-dark"><i /><i /><i /></span><span><b>Dark</b><small>Easy on the eyes</small></span>{theme === 'dark' && <Check size={16} />}</button></div></section>
      <section id="notifications" className="panel settings-section"><div className="settings-section-title"><div><h2>Notifications</h2><p>Choose which reminders you'd like to see.</p></div><span className="settings-section-icon"><BellRing size={17} /></span></div><div className="preference-list">{[['renewalReminders', 'Renewal reminders', 'A heads-up before a subscription renews.'], ['monthlySummary', 'Monthly spending summary', 'A quick recap of your recurring spend.'], ['reviewNudges', 'Review nudges', 'A reminder when a plan has not been reviewed recently.']].map(([key, title, hint]) => <div className="preference-row" key={key}><span><b>{title}</b><small>{hint}</small></span><button type="button" className={`switch ${preferences[key] ? 'on' : ''}`} aria-label={`${preferences[key] ? 'Disable' : 'Enable'} ${title}`} role="switch" aria-checked={preferences[key]} onClick={() => updatePreference(key)}><i /></button></div>)}</div><p className="settings-hint">Preferences are stored on this device.</p></section>
      <section id="data" className="panel settings-section"><div className="settings-section-title"><div><h2>Data & privacy</h2><p>Your subscription information is stored in Google Sheets.</p></div><span className="settings-section-icon"><ShieldCheck size={17} /></span></div><div className="data-action"><span><b>Export your subscriptions</b><small>Download your current list as a CSV file.</small></span><SecondaryButton onClick={exportData}><Download size={15} /> Export CSV</SecondaryButton></div><div className="data-action"><span><b>Refresh workspace data</b><small>Reload the latest subscriptions from Google Sheets.</small></span><button className="button button-danger-outline" onClick={() => setResetConfirm(true)}>Refresh data</button></div><div className="privacy-blurb"><ShieldCheck size={16} /><span>SubTrack sends authenticated subscription data to your configured backend and Google Sheets.</span></div></section>
    </div></div>
    {resetConfirm && <div className="modal-backdrop" onClick={() => setResetConfirm(false)}><div className="confirm-modal" onClick={(e) => e.stopPropagation()}><span className="confirm-icon"><FolderOpen size={20} /></span><h2>Refresh workspace data?</h2><p>This reloads subscriptions from Google Sheets and updates this view.</p><div className="confirm-actions"><SecondaryButton onClick={() => setResetConfirm(false)}>Cancel</SecondaryButton><button className="button button-danger" onClick={resetData}>Refresh data</button></div></div></div>}
  </>;
}
