import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Bell, Check, ChevronDown, CreditCard, Eye, EyeOff, LayoutDashboard, LogIn, Menu, Plus, Search, Settings, Tags, Target, TrendingUp, UserPlus, WalletCards, X } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { createTransaction, getTransactions, login, register } from './api'
import './App.css'

const formatCurrency = (value) => `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const getInitials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

const cashFlow = [
  { month: 'Jan', income: 3900, spending: 2600 },
  { month: 'Feb', income: 4200, spending: 2900 },
  { month: 'Mar', income: 4050, spending: 2750 },
  { month: 'Apr', income: 4500, spending: 3100 },
  { month: 'May', income: 4380, spending: 2950 },
  { month: 'Jun', income: 4820, spending: 3020 },
]

const initialTransactions = [
  { id: 1, name: 'Whole Foods Market', category: 'Groceries', date: 'Today, 10:42 AM', amount: -84.32, color: 'mint', icon: 'W' },
  { id: 2, name: 'Salary deposit', category: 'Income', date: 'Yesterday, 9:00 AM', amount: 4200, color: 'blue', icon: 'S' },
  { id: 3, name: 'Netflix', category: 'Entertainment', date: 'Jun 18, 8:30 PM', amount: -15.49, color: 'coral', icon: 'N' },
  { id: 4, name: 'City electric', category: 'Utilities', date: 'Jun 17, 2:15 PM', amount: -92.1, color: 'yellow', icon: 'C' },
]

const categories = [
  { label: 'Housing', value: 34, amount: '₹1,125', color: '#ed7d62' },
  { label: 'Food & dining', value: 24, amount: '₹794', color: '#4d8c77' },
  { label: 'Transport', value: 16, amount: '₹528', color: '#e5b84b' },
  { label: 'Lifestyle', value: 14, amount: '₹462', color: '#7399c2' },
]

function PageHeading({ eyebrow, title, description, action }) {
  return <section className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="subtle">{description}</p></div>{action}</section>
}

function TransactionsView({ transactions, setIsModalOpen }) {
  const [filter, setFilter] = useState('All')
  const filters = ['All', 'Income', 'Expense']
  const visibleTransactions = transactions.filter((transaction) => filter === 'All' || (filter === 'Income' ? transaction.amount > 0 : transaction.amount < 0))

  return <>
    <PageHeading eyebrow="Money movement" title="Transactions" description="Review and manage everything moving in and out of your account." action={<button className="primary-button" onClick={() => setIsModalOpen(true)}><Plus size={18} /> Add transaction</button>} />
    <section className="metric-grid compact-metrics"><article className="metric-card"><div className="card-top"><span>This month</span><CreditCard size={18} /></div><strong>₹3,020.40</strong><div className="metric-change negative"><ArrowUpRight size={15} /> 24 expenses</div></article><article className="metric-card"><div className="card-top"><span>Money in</span><div className="metric-icon income"><ArrowDownLeft size={17} /></div></div><strong>₹4,820.00</strong><div className="metric-change positive">+12.6% <span>vs last month</span></div></article><article className="metric-card"><div className="card-top"><span>Net change</span><div className="metric-icon income"><TrendingUp size={17} /></div></div><strong>₹1,799.60</strong><div className="metric-change positive">Healthy cash flow</div></article></section>
    <section className="panel table-panel"><div className="table-toolbar"><div className="filter-tabs">{filters.map((item) => <button className={filter === item ? 'filter-tab active' : 'filter-tab'} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div><button className="select-button">June 2025 <ChevronDown size={15} /></button></div><div className="transaction-table"><div className="table-head"><span>Transaction</span><span>Category</span><span>Date</span><span>Amount</span></div>{visibleTransactions.map((transaction) => <div className="table-row" key={transaction.id}><div className="transaction-info table-transaction"><div className={`transaction-icon ${transaction.color}`}>{transaction.icon}</div><strong>{transaction.name}</strong></div><span>{transaction.category}</span><span>{transaction.date}</span><strong className={transaction.amount > 0 ? 'amount positive' : 'amount'}>{transaction.amount > 0 ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}</strong></div>)}</div></section>
  </>
}

function BudgetsView() {
  const [budgets, setBudgets] = useState([{ name: 'Housing', spent: 1125, limit: 1400, color: 'coral' }, { name: 'Food & dining', spent: 794, limit: 1000, color: 'mint' }, { name: 'Transport', spent: 528, limit: 700, color: 'yellow' }, { name: 'Lifestyle', spent: 462, limit: 600, color: 'blue' }])
  const [isAdding, setIsAdding] = useState(false)
  const [newBudget, setNewBudget] = useState({ name: '', limit: '' })
  const addBudget = (event) => { event.preventDefault(); if (!newBudget.name || !newBudget.limit) return; setBudgets([...budgets, { name: newBudget.name, spent: 0, limit: Number(newBudget.limit), color: 'blue' }]); setNewBudget({ name: '', limit: '' }); setIsAdding(false) }
  return <><PageHeading eyebrow="Plan ahead" title="Budgets" description="Stay close to the spending limits that matter to you." action={<button className="primary-button" onClick={() => setIsAdding(true)}><Plus size={18} /> New budget</button>} /><section className="budget-summary"><div><span>Total planned</span><strong>₹{budgets.reduce((total, budget) => total + budget.limit, 0).toLocaleString('en-IN')}</strong><small>across {budgets.length} categories</small></div><div><span>Spent so far</span><strong>₹{budgets.reduce((total, budget) => total + budget.spent, 0).toLocaleString('en-IN')}</strong><small className="positive">78.6% used</small></div><div><span>Remaining</span><strong className="positive">₹{budgets.reduce((total, budget) => total + budget.limit - budget.spent, 0).toLocaleString('en-IN')}</strong><small>this month</small></div></section><section className="budget-grid">{budgets.map((budget) => { const percentage = budget.limit ? Math.round((budget.spent / budget.limit) * 100) : 0; return <article className="panel budget-card" key={budget.name}><div className="budget-card-top"><div className={`budget-icon ${budget.color}`}>{budget.name[0]}</div><button className="more-button" onClick={() => setBudgets(budgets.filter((item) => item.name !== budget.name))} aria-label={`Remove ${budget.name} budget`}>•••</button></div><h2>{budget.name}</h2><div className="budget-values"><strong>₹{budget.spent.toLocaleString('en-IN')}</strong><span>of ₹{budget.limit.toLocaleString('en-IN')}</span></div><div className={`progress-track ${budget.color}`}><span style={{ width: `${percentage}%` }} /></div><div className="goal-footer"><span>{percentage}% used</span><strong>₹{(budget.limit - budget.spent).toLocaleString('en-IN')} left</strong></div></article> })}</section>{isAdding && <div className="modal-backdrop" onClick={() => setIsAdding(false)}><form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={addBudget}><div className="modal-heading"><div><p className="eyebrow">New plan</p><h2>Add a budget</h2></div><button type="button" className="icon-button" onClick={() => setIsAdding(false)} aria-label="Close"><X size={19} /></button></div><label>Category<input value={newBudget.name} onChange={(event) => setNewBudget({ ...newBudget, name: event.target.value })} placeholder="e.g. Education" autoFocus /></label><label>Monthly limit<div className="amount-input"><span>₹</span><input type="number" min="1" value={newBudget.limit} onChange={(event) => setNewBudget({ ...newBudget, limit: event.target.value })} placeholder="0" /></div></label><button className="primary-button submit-button" type="submit">Create budget <ArrowUpRight size={17} /></button></form></div>}</>
}

function CategoriesView() {
  const [categoryList, setCategoryList] = useState(categories)
  const [isAdding, setIsAdding] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const addCategory = (event) => { event.preventDefault(); if (!newCategory) return; setCategoryList([...categoryList, { label: newCategory, value: 0, amount: '₹0', color: '#7399c2' }]); setNewCategory(''); setIsAdding(false) }
  return <><PageHeading eyebrow="Your patterns" title="Categories" description="Understand the shape of your spending at a glance." action={<button className="primary-button" onClick={() => setIsAdding(true)}><Plus size={18} /> Add category</button>} /><section className="category-overview"><article className="panel category-hero"><div><p className="eyebrow">Total spending</p><strong>₹3,020.40</strong><p className="subtle">June 1 - June 21, 2025</p></div><div className="donut large-donut"><div className="donut-center"><strong>{categoryList.length}</strong><span>categories</span></div></div></article><article className="panel category-breakdown"><div className="panel-heading"><div><h2>Category breakdown</h2><p>Compared with last month</p></div></div>{categoryList.map((category) => <div className="category-detail" key={category.label}><div className="category-detail-name"><i style={{ backgroundColor: category.color }} /><strong>{category.label}</strong><span>{category.value}%</span></div><div className="detail-bar"><span style={{ width: `${category.value * 2.2}%`, backgroundColor: category.color }} /></div><div className="category-detail-amount"><strong>{category.amount}</strong><span className="positive">+4.2%</span></div></div>)}</article></section><section className="panel insight-panel"><div className="insight-symbol">✦</div><div><h2>Your biggest opportunity</h2><p>Food & dining is your second-largest category. You&apos;ve spent ₹110 less here than this time last month.</p></div><button className="text-button" onClick={() => setIsAdding(true)}>Add a category <Plus size={15} /></button></section>{isAdding && <div className="modal-backdrop" onClick={() => setIsAdding(false)}><form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={addCategory}><div className="modal-heading"><div><p className="eyebrow">Spending groups</p><h2>Add a category</h2></div><button type="button" className="icon-button" onClick={() => setIsAdding(false)} aria-label="Close"><X size={19} /></button></div><label>Category name<input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="e.g. Education" autoFocus /></label><button className="primary-button submit-button" type="submit">Save category <ArrowUpRight size={17} /></button></form></div>}</>
}

function SettingsView() {
  const [tab, setTab] = useState('Profile')
  const [saved, setSaved] = useState(false)
  return <><PageHeading eyebrow="Workspace" title="Settings" description="Keep your account and preferences in sync." /><section className="settings-layout"><nav className="settings-nav">{['Profile', 'Notifications', 'Preferences'].map((item) => <button className={tab === item ? 'settings-link active' : 'settings-link'} key={item} onClick={() => { setTab(item); setSaved(false) }}>{item === 'Profile' ? <WalletCards size={17} /> : item === 'Notifications' ? <Bell size={17} /> : <Settings size={17} />}{item}</button>)}</nav><article className="panel settings-panel">{tab === 'Profile' ? <><div className="settings-title"><div><h2>Personal profile</h2><p>Update the details connected to your FinPulse account.</p></div><div className="large-avatar">AM</div></div><div className="settings-fields"><label>Full name<input defaultValue="Alex Morgan" /></label><label>Email address<input defaultValue="alex.morgan@example.com" type="email" /></label><label>Currency<select defaultValue="INR"><option value="INR">INR - Indian Rupee</option><option value="USD">USD - US Dollar</option><option value="EUR">EUR - Euro</option></select></label><label>Monthly savings target<input defaultValue="2500" type="number" /></label></div></> : <div className="settings-title"><div><h2>{tab}</h2><p>{tab === 'Notifications' ? 'Choose which updates should reach you.' : 'Customize how FinPulse feels and behaves.'}</p></div><div className="settings-placeholder">{tab === 'Notifications' ? '🔔' : '✦'}</div></div>}<div className="settings-footer"><span>{saved ? 'Changes saved just now' : 'Your preferences are saved locally'}</span><button className="primary-button" onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save changes'}</button></div></article></section></>
}

function LegacyAuthScreen({ onContinue }) {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  void name
  void setName

  return <div className="auth-shell"><div className="auth-decoration"><div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" /><div className="auth-note"><span>✦</span><strong>Money, made clearer.</strong><small>Your whole financial picture in one calm place.</small></div></div><main className="auth-card"><div className="auth-brand"><span className="brand-mark"><TrendingUp size={18} /></span><strong>fin<span>pulse</span></strong></div><div className="auth-heading"><p className="eyebrow">Your financial workspace</p><h1>{mode === 'login' ? 'Welcome back.' : 'Start your pulse.'}</h1><p>{mode === 'login' ? 'Sign in to pick up where you left off.' : 'Create a calmer way to understand your money.'}</p></div><div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}><LogIn size={15} /> Sign in</button><button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}><UserPlus size={15} /> Create account</button></div><form onSubmit={(event) => { event.preventDefault(); onContinue() }}>{mode === 'register' && <label>Full name<input placeholder="Alex Morgan" /></label>}<label>Email address<input type="email" placeholder="you@example.com" required /></label><label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} placeholder="At least 6 characters" required minLength="6" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>{mode === 'register' && <label className="check-label"><input type="checkbox" required /><span>I agree to the terms and privacy policy.</span></label>}<button className="primary-button auth-submit" type="submit">{mode === 'login' ? 'Enter FinPulse' : 'Create my account'} <ArrowUpRight size={17} /></button></form><div className="auth-trust"><Check size={14} /> Your data stays private and in your control.</div></main></div>
}

function AuthScreen({ onContinue }) {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      const response = mode === 'register'
        ? await register({ name: name.trim(), email, password })
        : await login({ email, password })
      localStorage.setItem('finpulse_token', response.data.token)
      localStorage.setItem('finpulse_user', JSON.stringify(response.data.user))
      onContinue(response.data.user)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to connect to the FinPulse API')
    } finally {
      setIsSubmitting(false)
    }
  }

  return <div className="auth-shell">
    <div className="auth-decoration"><div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" /><div className="auth-note"><span>✦</span><strong>Money, made clearer.</strong><small>Your whole financial picture in one calm place.</small></div></div>
    <main className="auth-card">
      <div className="auth-brand"><span className="brand-mark"><TrendingUp size={18} /></span><strong>fin<span>pulse</span></strong></div>
      <div className="auth-heading"><p className="eyebrow">Your financial workspace</p><h1>{mode === 'login' ? 'Welcome back.' : 'Start your pulse.'}</h1><p>{mode === 'login' ? 'Sign in to pick up where you left off.' : 'Create a calmer way to understand your money.'}</p></div>
      <div className="auth-tabs"><button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}><LogIn size={15} /> Sign in</button><button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}><UserPlus size={15} /> Create account</button></div>
      <form onSubmit={submit}>
        {mode === 'register' && <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" required /></label>}
        <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
        <label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" required minLength="6" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
        {mode === 'register' && <label className="check-label"><input type="checkbox" required /><span>I agree to the terms and privacy policy.</span></label>}
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Connecting...' : mode === 'login' ? 'Enter FinPulse' : 'Create my account'} <ArrowUpRight size={17} /></button>
      </form>
      <div className="auth-trust"><Check size={14} /> Your data stays private and in your control.</div>
    </main>
  </div>
}

function App() {
  void LegacyAuthScreen
  const [isSignedIn, setIsSignedIn] = useState(() => Boolean(localStorage.getItem('finpulse_token')))
  const [userName, setUserName] = useState(() => JSON.parse(localStorage.getItem('finpulse_user') || 'null')?.name || '')
  const [activeView, setActiveView] = useState('Overview')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [form, setForm] = useState({ name: '', amount: '', category: 'Groceries', type: 'expense' })
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const displayName = userName || 'FinPulse user'
  const initials = getInitials(displayName)

  useEffect(() => {
    if (!isSignedIn) return
    getTransactions()
      .then((response) => setTransactions(response.data.transactions.map((transaction) => ({ ...transaction, id: transaction._id, amount: transaction.type === 'income' ? transaction.amount : -transaction.amount, color: transaction.type === 'income' ? 'blue' : 'mint', icon: transaction.name[0].toUpperCase(), date: new Date(transaction.date).toLocaleDateString() }))))
      .catch(() => {})
  }, [isSignedIn])

  if (!isSignedIn) return <AuthScreen onContinue={(user) => { setUserName(user.name); setIsSignedIn(true) }} />

  const addTransaction = (event) => {
    event.preventDefault()
    if (!form.name || !form.amount) return
    const amount = Number(form.amount) * (form.type === 'income' ? 1 : -1)
    createTransaction({ name: form.name, amount: Math.abs(amount), type: form.type, category: form.category })
      .then((response) => { const transaction = response.data.transaction; setTransactions([{ ...transaction, id: transaction._id, amount, color: form.type === 'income' ? 'blue' : 'mint', icon: form.name[0].toUpperCase(), date: 'Just now' }, ...transactions]); setForm({ name: '', amount: '', category: 'Groceries', type: 'expense' }); setIsModalOpen(false) })
      .catch(() => {})
  }

  const navItems = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Transactions', icon: CreditCard },
    { label: 'Budgets', icon: Target },
    { label: 'Categories', icon: Tags },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${isMenuOpen ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark"><TrendingUp size={18} /></span><span>fin<span>pulse</span></span></div>
        <div className="sidebar-label">Workspace</div>
        <nav>{navItems.map(({ label, icon: Icon }) => <button className={activeView === label ? 'nav-item active' : 'nav-item'} key={label} onClick={() => { setActiveView(label); setIsMenuOpen(false) }}><Icon size={18} /><span>{label}</span>{label === 'Transactions' && <small>24</small>}</button>)}</nav>
        <div className="sidebar-label bottom-label">Manage</div>
        <button className={activeView === 'Settings' ? 'nav-item active' : 'nav-item'} onClick={() => { setActiveView('Settings'); setIsMenuOpen(false) }}><Settings size={18} /><span>Settings</span></button>
        <div className="sidebar-footer"><div className="avatar">{initials}</div><div><strong>{displayName}</strong><span>Personal account</span></div><ChevronDown size={15} /></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><button className="icon-button menu-button" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Open menu"><Menu size={20} /></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{activeView}</strong></div><div className="top-actions"><div className={`top-search ${isSearchOpen ? 'open' : ''}`}><button className="icon-button" onClick={() => setIsSearchOpen(!isSearchOpen)} aria-label="Search"><Search size={19} /></button>{isSearchOpen && <input autoFocus placeholder="Search transactions" />}</div><div className="notification-wrap"><button className="icon-button notification" onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} aria-label="Notifications"><Bell size={19} /><i /></button>{isNotificationsOpen && <div className="popover notification-popover"><strong>Notifications</strong><p>Your monthly savings goal is 72% complete.</p><p className="positive">You&apos;re ahead of pace this month.</p></div>}</div><div className="profile-wrap"><button className="top-avatar" onClick={() => setIsProfileOpen(!isProfileOpen)} aria-label="Open profile menu">{initials}</button>{isProfileOpen && <div className="popover profile-popover"><strong>{displayName}</strong><span>Personal account</span><button onClick={() => setActiveView('Settings')}>Account settings</button><button className="signout" onClick={() => setIsSignedIn(false)}>Sign out</button></div>}</div></div></header>

        <div className="content-wrap">
          {activeView === 'Overview' ? <>
          <section className="welcome-row"><div><p className="eyebrow">Saturday, June 21, 2025</p><h1>Good morning, {displayName.split(' ')[0]} <span>✦</span></h1><p className="subtle">Here&apos;s what&apos;s happening with your money.</p></div><button className="primary-button" onClick={() => setIsModalOpen(true)}><Plus size={18} /> Add transaction</button></section>

          <section className="metric-grid">
            <article className="metric-card balance-card"><div className="card-top"><span>Total balance</span><WalletCards size={19} /></div><strong>₹12,480.75</strong><div className="metric-change positive"><ArrowUpRight size={15} /> 8.4% <span>vs last month</span></div><div className="balance-spark"><span /><span /><span /><span /><span /><span /><span /></div></article>
            <article className="metric-card"><div className="card-top"><span>Income</span><div className="metric-icon income"><ArrowDownLeft size={17} /></div></div><strong>₹4,820.00</strong><div className="metric-change positive"><ArrowUpRight size={15} /> 12.6% <span>vs last month</span></div></article>
            <article className="metric-card"><div className="card-top"><span>Expenses</span><div className="metric-icon expense"><ArrowUpRight size={17} /></div></div><strong>₹3,020.40</strong><div className="metric-change negative"><ArrowUpRight size={15} /> 3.2% <span>vs last month</span></div></article>
          </section>

          <section className="dashboard-grid"><article className="panel chart-panel"><div className="panel-heading"><div><h2>Cash flow</h2><p>Income and spending over time</p></div><button className="select-button">Last 6 months <ChevronDown size={15} /></button></div><div className="legend"><span><i className="income-dot" /> Income</span><span><i className="spending-dot" /> Spending</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={cashFlow} margin={{ top: 14, right: 4, left: -25, bottom: 0 }}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4d8c77" stopOpacity={0.22} /><stop offset="100%" stopColor="#4d8c77" stopOpacity={0} /></linearGradient><linearGradient id="spendingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ed7d62" stopOpacity={0.18} /><stop offset="100%" stopColor="#ed7d62" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#e9e5dc" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9a958b', fontSize: 12 }} /><Tooltip contentStyle={{ border: '1px solid #e8e3d8', borderRadius: 8, fontSize: 12, boxShadow: '0 8px 24px rgba(48, 43, 33, .1)' }} formatter={(value) => [formatCurrency(value), '']} /><Area type="monotone" dataKey="income" stroke="#4d8c77" fill="url(#incomeFill)" strokeWidth={2.5} /><Area type="monotone" dataKey="spending" stroke="#ed7d62" fill="url(#spendingFill)" strokeWidth={2.5} /></AreaChart></ResponsiveContainer></div></article>
            <article className="panel spending-panel"><div className="panel-heading"><div><h2>Spending</h2><p>Where your money goes</p></div><button className="more-button" aria-label="More spending options">•••</button></div><div className="donut"><div className="donut-center"><strong>₹3,020</strong><span>this month</span></div></div><div className="category-list">{categories.map((category) => <div className="category-row" key={category.label}><span className="category-name"><i style={{ backgroundColor: category.color }} />{category.label}</span><strong>{category.amount}</strong><span className="category-value">{category.value}%</span></div>)}</div></article></section>

          <section className="lower-grid"><article className="panel transactions-panel"><div className="panel-heading"><div><h2>Recent transactions</h2><p>Your latest money movements</p></div><button className="text-button" onClick={() => setActiveView('Transactions')}>View all <ArrowUpRight size={15} /></button></div><div className="transaction-list">{transactions.slice(0, 4).map((transaction) => <div className="transaction-row" key={transaction.id}><div className={`transaction-icon ${transaction.color}`}>{transaction.icon}</div><div className="transaction-info"><strong>{transaction.name}</strong><span>{transaction.category} <b>·</b> {transaction.date}</span></div><strong className={transaction.amount > 0 ? 'amount positive' : 'amount'}>{transaction.amount > 0 ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}</strong></div>)}</div></article><article className="panel goal-panel"><div className="panel-heading"><div><h2>Monthly goal</h2><p>Your savings target</p></div><Target size={19} className="goal-icon" /></div><div className="goal-amount"><strong>₹1,800</strong><span>of ₹2,500</span></div><div className="progress-track"><span /></div><div className="goal-footer"><span>72% complete</span><strong>₹700 to go</strong></div><div className="goal-note"><span>✦</span> You&apos;re ahead of your pace this month.</div></article></section>
          </> : activeView === 'Transactions' ? <TransactionsView transactions={transactions} setIsModalOpen={setIsModalOpen} /> : activeView === 'Budgets' ? <BudgetsView /> : activeView === 'Categories' ? <CategoriesView /> : <SettingsView />}
        </div>
      </main>

      {isModalOpen && <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}><div className="modal" onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><p className="eyebrow">New activity</p><h2>Add a transaction</h2></div><button className="icon-button" onClick={() => setIsModalOpen(false)} aria-label="Close"><X size={19} /></button></div><form onSubmit={addTransaction}><div className="type-toggle"><button type="button" className={form.type === 'expense' ? 'selected expense-type' : ''} onClick={() => setForm({ ...form, type: 'expense' })}>Expense</button><button type="button" className={form.type === 'income' ? 'selected income-type' : ''} onClick={() => setForm({ ...form, type: 'income' })}>Income</button></div><label>Description<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Coffee shop" autoFocus /></label><label>Amount<div className="amount-input"><span>₹</span><input type="number" min="0" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="0.00" /></div></label><label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Groceries</option><option>Housing</option><option>Transport</option><option>Entertainment</option><option>Income</option></select></label><button className="primary-button submit-button" type="submit">Save transaction <ArrowUpRight size={17} /></button></form></div></div>}
    </div>
  )
}

export default App
