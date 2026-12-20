import { Fragment, useState } from 'react';
import FeedingPage from './FeedingPage';
import ReproductionPage from './ReproductionPage';
import ProductionPage from './ProductionPage';
import SettingsPage from './SettingsPage';
import LivestockPricingPage from './LivestockPricingPage';
import GeneralLivestockExpensesPage from './GeneralLivestockExpensesPage';
import LivestockSellingPage from './LivestockSellingPage';
import LivestockProfitabilityPage from './LivestockProfitabilityPage';
import { NavLink, Route, Routes } from 'react-router-dom';
import { useGetLivestockQuery, type Livestock, type CreateLivestockRequest, useCreateLivestockMutation, useUploadLivestockPhotoMutation, useLazyGetLivestockQuery, useUpdateLivestockMutation, useGetHealthRecordsQuery, useCreateHealthRecordMutation, useGetPreventiveTreatmentsQuery, useCreatePreventiveTreatmentMutation, type HealthRecordStatus, type PreventiveTreatmentType } from './app/services/farmCentralApi';

const navItems = [
  { section: 'OVERVIEW', label: 'Overview', to: '/', icon: 'bi-grid-1x2' },
  { section: 'LIVESTOCK OPERATIONS', label: 'Livestock', to: '/livestock', icon: 'bi-clipboard2-pulse' },
  { section: 'LIVESTOCK OPERATIONS', label: 'Production', to: '/production', icon: 'bi-diagram-3' },
  { section: 'LIVESTOCK OPERATIONS', label: 'Feeding', to: '/feeding', icon: 'bi-basket2' },
  { section: 'LIVESTOCK OPERATIONS', label: 'Health records', to: '/health', icon: 'bi-heart-pulse' },
  { section: 'LIVESTOCK OPERATIONS', label: 'Reproduction', to: '/reproduction', icon: 'bi-gender-female' },
  { section: 'FINANCIALS', label: 'Smart pricing', to: '/livestock-pricing', icon: 'bi-calculator' },
  { section: 'FINANCIALS', label: 'Livestock selling', to: '/livestock-selling', icon: 'bi-cart-check' },
  { section: 'FINANCIALS', label: 'Livestock profitability', to: '/livestock-profitability', icon: 'bi-graph-up-arrow' },
  { section: 'FINANCIALS', label: 'General Livestock Expenses', to: '/general-livestock-expenses', icon: 'bi-cash-stack' },
  { section: 'INSIGHTS', label: 'Reports', to: '/reports', icon: 'bi-bar-chart' },
];

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><i className="bi bi-leaf-fill" /></div>
          <div><div className="brand-name">FarmCentral</div><div className="brand-caption">FARM MANAGEMENT</div></div>
        </div>
        <nav className="nav flex-column gap-1">
          {navItems.map((item, index) => <Fragment key={item.to}>
            {(index === 0 || navItems[index - 1].section !== item.section) && <div className="sidebar-label sidebar-section-label">{item.section}</div>}
            <NavLink to={item.to} end={item.to === '/'} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}><i className={`bi ${item.icon}`} /><span>{item.label}</span>{item.label === 'Livestock' && <span className="nav-chevron">›</span>}</NavLink>
          </Fragment>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="farm-card"><div className="farm-avatar">FC</div><div><strong>My Farm</strong><small>Farm workspace</small></div><i className="bi bi-chevron-expand ms-auto" /></div>
          <NavLink to="/settings" onClick={() => setSidebarOpen(false)} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}><i className="bi bi-gear" /><span>Settings</span></NavLink>
        </div>
      </aside>
      <div className="main-panel">
        <header className="topbar">
          <button className="btn icon-button d-lg-none" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle navigation"><i className="bi bi-list" /></button>
          <div className="breadcrumb-text">Workspace <i className="bi bi-chevron-right" /> <strong>Farm overview</strong></div>
          <div className="topbar-actions"><button className="btn icon-button" aria-label="Notifications"><i className="bi bi-bell" /><span className="notification-dot" /></button><div className="user-avatar">AG</div><div className="user-meta"><strong>Farm Admin</strong><small>Administrator</small></div><i className="bi bi-chevron-down user-chevron" /></div>
        </header>
        <main className="page-content"><Routes><Route path="/" element={<Dashboard />} /><Route path="/livestock" element={<LivestockPage />} /><Route path="/livestock-pricing" element={<LivestockPricingPage />} /><Route path="/livestock-selling" element={<LivestockSellingPage />} /><Route path="/livestock-profitability" element={<LivestockProfitabilityPage />} /><Route path="/feeding" element={<FeedingPage />} /><Route path="/health" element={<HealthRecordsPage />} /><Route path="/reproduction" element={<ReproductionPage />} /><Route path="/production" element={<ProductionPage />} /> <Route path="/general-livestock-expenses" element={<GeneralLivestockExpensesPage />} /> <Route path="/settings" element={<SettingsPage />} /><Route path="*" element={<ComingSoon />} /></Routes></main>
        <footer className="app-footer"><span>© {new Date().getFullYear()} FarmCentral</span><span>Farm operations, made clearer.</span></footer>
      </div>
      {sidebarOpen && <button className="sidebar-backdrop d-lg-none" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function Dashboard() {
  const { data, isLoading } = useGetLivestockQuery({ page: 1, pageSize: 5 });
  const total = data?.totalCount ?? 0;
  const active = data?.items.filter((x) => x.status === 'Active').length ?? 0;
  const stats = [
    { label: 'Total livestock', value: isLoading ? '—' : total.toLocaleString(), icon: 'bi-clipboard2-pulse', tone: 'green', change: 'Registered records' },
    { label: 'Active in this page', value: isLoading ? '—' : active.toLocaleString(), icon: 'bi-heart-pulse', tone: 'blue', change: 'Current page sample' },
    { label: 'Pending activities', value: '—', icon: 'bi-calendar2-check', tone: 'amber', change: 'Coming soon' },
    { label: 'Monthly expenses', value: '—', icon: 'bi-wallet2', tone: 'purple', change: 'Coming soon' },
  ];
  return <>
    <PageHeading eyebrow="MONDAY, FARM OVERVIEW" title="Good day, welcome back." subtitle="Here’s what’s happening across your farm today." action={<button className="btn btn-success" onClick={() => window.location.assign('/livestock')}><i className="bi bi-plus-lg me-2" />Add livestock</button>} />
    <div className="row g-3 mb-4">{stats.map((s) => <div className="col-12 col-sm-6 col-xl-3" key={s.label}><div className="stat-card"><div className="d-flex justify-content-between align-items-start"><span className="stat-label">{s.label}</span><span className={`stat-icon ${s.tone}`}><i className={`bi ${s.icon}`} /></span></div><div className="stat-value">{s.value}</div><div className="stat-foot">{s.change}</div></div></div>)}</div>
    <div className="row g-3">
      <div className="col-12 col-xl-8"><section className="content-card h-100"><div className="card-heading"><div><h2>Livestock snapshot</h2><p>Your latest registered animals</p></div><NavLink to="/livestock" className="text-link">View all <i className="bi bi-arrow-right" /></NavLink></div><LivestockTable rows={data?.items ?? []} compact /></section></div>
      <div className="col-12 col-xl-4"><section className="content-card h-100"><div className="card-heading"><div><h2>Quick actions</h2><p>Common farm tasks</p></div></div><div className="quick-actions"><NavLink to="/livestock" className="quick-action"><span className="quick-icon green"><i className="bi bi-plus-circle" /></span><span><strong>Register livestock</strong><small>Add an animal to your records</small></span><i className="bi bi-chevron-right ms-auto" /></NavLink><NavLink to="/feeding" className="quick-action"><span className="quick-icon blue"><i className="bi bi-basket" /></span><span><strong>Feeding records</strong><small>Track daily feeding activities</small></span><i className="bi bi-chevron-right ms-auto" /></NavLink><NavLink to="/health" className="quick-action"><span className="quick-icon amber"><i className="bi bi-heart-pulse" /></span><span><strong>Health records</strong><small>Monitor animal health</small></span><i className="bi bi-chevron-right ms-auto" /></NavLink></div></section></div>
    </div>
  </>;
}

function LivestockPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Livestock | null>(null);
  const [editingAnimal, setEditingAnimal] = useState<Livestock | null>(null);
  const [copyingAnimal, setCopyingAnimal] = useState<Livestock | null>(null);
  const { data, isLoading, isFetching, error, refetch } = useGetLivestockQuery({ search: search || undefined, type: type || undefined, status: status || undefined, page: 1, pageSize: 50 });
  const rows = data?.items ?? [];
  return <>
    <PageHeading eyebrow="FARM RECORDS" title="Livestock" subtitle="Manage animal profiles, identification, and current status." action={<button className="btn btn-success" onClick={() => setShowForm(true)}><i className="bi bi-plus-lg me-2" />Register livestock</button>} />
    <section className="content-card">
      <div className="toolbar"><div className="search-box"><i className="bi bi-search" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or tag number..." aria-label="Search livestock" /></div><select className="form-select filter-select" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type"><option value="">All types</option>{['Cow','Duck','Pig','Chicken','Goat'].map((x) => <option key={x}>{x}</option>)}</select><select className="form-select filter-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{['Active','Sold','Deceased','Transferred'].map((x) => <option key={x}>{x}</option>)}</select><button className="btn btn-light border refresh-button" onClick={() => refetch()} aria-label="Refresh livestock"><i className={`bi bi-arrow-clockwise ${isFetching ? 'spin' : ''}`} /></button></div>
      {error && <div className="alert alert-warning m-3">Could not load livestock from the API. Check the API URL and CORS configuration, then try again. <button className="btn btn-sm btn-outline-dark ms-2" onClick={() => refetch()}>Retry</button></div>}
      {isLoading ? <div className="empty-state"><div className="spinner-border spinner-border-sm text-success" /> <span>Loading livestock...</span></div> : <LivestockTable rows={rows} onSelect={setSelectedAnimal} onEdit={setEditingAnimal} onCopy={setCopyingAnimal} />}
      <div className="table-footer"><span>Showing {rows.length} of {data?.totalCount ?? 0} records</span><span>Page {data?.page ?? 1} of {data?.totalPages ?? 1}</span></div>
    </section>
    {showForm && <LivestockForm onClose={() => setShowForm(false)} />}
    {copyingAnimal && <LivestockForm initialAnimal={copyingAnimal} onClose={() => setCopyingAnimal(null)} />}
    {selectedAnimal && <LivestockDetails animal={selectedAnimal} onClose={() => setSelectedAnimal(null)} onEdit={() => { setEditingAnimal(selectedAnimal); setSelectedAnimal(null); }} />}
    {editingAnimal && <LivestockEditForm animal={editingAnimal} onClose={() => setEditingAnimal(null)} />}
  </>;
}

function LivestockTable({ rows, compact = false, onSelect, onEdit, onCopy }: { rows: Livestock[]; compact?: boolean; onSelect?: (animal: Livestock) => void; onEdit?: (animal: Livestock) => void; onCopy?: (animal: Livestock) => void }) {
  if (!rows.length) return <div className="empty-state"><div className="empty-icon"><i className="bi bi-inbox" /></div><strong>No livestock records yet</strong><span>Registered animals will appear here.</span></div>;
  return <div className="table-responsive"><table className="table livestock-table align-middle mb-0"><thead><tr><th>PHOTO</th><th>DISPLAY NO.</th><th>ANIMAL</th><th>TYPE</th><th>BREED</th><th>GENDER</th><th>WEIGHT</th><th>STATUS</th>{(onSelect || onEdit || onCopy) && <th className="text-end">ACTIONS</th>}</tr></thead><tbody>{rows.slice(0, compact ? 5 : undefined).map((x) => <tr key={x.id}><td>{x.photoUrl ? <img className="livestock-photo-thumb" src={(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000') + x.photoUrl} alt={x.name} /> : <span className="livestock-photo-placeholder"><i className="bi bi-camera" /></span>}</td><td><span className="display-number">#{String(x.displayNumber).padStart(4, '0')}</span></td><td><div className="animal-cell"><span className="animal-avatar"><i className={`bi ${x.type === 'Cow' ? 'bi-emoji-smile' : 'bi-activity'}`} /></span><span><strong>{x.name}</strong><small>{x.tagNumber}</small></span></div></td><td>{x.type}</td><td>{x.breed || '—'}</td><td>{x.gender}</td><td>{x.currentWeight != null ? `${x.currentWeight.toLocaleString()} kg` : '—'}</td><td><span className={`status-pill ${x.status.toLowerCase()}`}>{x.status}</span></td>{(onSelect || onEdit || onCopy) && <td className="text-end text-nowrap">{onSelect && <button type="button" className="btn btn-sm livestock-row-action livestock-row-action-view me-1" onClick={() => onSelect(x)} title={`View ${x.name}`} aria-label={`View ${x.name}`}><i className="bi bi-eye" /></button>}{onEdit && <button type="button" className="btn btn-sm livestock-row-action livestock-row-action-edit" onClick={() => onEdit(x)} title={`Edit ${x.name}`} aria-label={`Edit ${x.name}`}><i className="bi bi-pencil-square" /></button>}{onCopy && <button type="button" className="btn btn-sm livestock-row-action livestock-row-action-copy ms-1" onClick={() => onCopy(x)} title={`Copy ${x.name}`} aria-label={`Copy ${x.name}`}><i className="bi bi-copy" /></button>}</td>}</tr>)}</tbody></table></div>;
}

function LivestockForm({ onClose, initialAnimal }: { onClose: () => void; initialAnimal?: Livestock | null }) {
  const [createLivestock, { isLoading, error }] = useCreateLivestockMutation();
  const [findLivestock] = useLazyGetLivestockQuery();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [tagBase, setTagBase] = useState('');
  const [duplicateTag, setDuplicateTag] = useState(false);
  const [form, setForm] = useState<CreateLivestockRequest>(() => initialAnimal ? { tagNumber: '', name: initialAnimal.name, type: initialAnimal.type, gender: initialAnimal.gender, status: 'Active', breed: initialAnimal.breed ?? undefined, currentWeight: initialAnimal.currentWeight ?? undefined, birthDate: initialAnimal.birthDate ?? undefined, dateAcquired: initialAnimal.dateAcquired ?? undefined, acquisitionCost: initialAnimal.acquisitionCost ?? undefined, notes: initialAnimal.notes ?? undefined } : { tagNumber: '', name: '', type: 'Cow', gender: 'Unknown', status: 'Active' });
  const tagTypeCodes: Record<CreateLivestockRequest['type'], string> = { Cow: 'COW', Duck: 'DUC', Pig: 'PIG', Chicken: 'CHI', Goat: 'GOA' };
  const tagPrefix = tagTypeCodes[form.type];
  const generatedTag = tagBase.trim() ? `${tagPrefix}-${tagBase.trim()}` : '';
  const update = <K extends keyof CreateLivestockRequest>(key: K, value: CreateLivestockRequest[K]) => setForm((old) => ({ ...old, [key]: value }));
  const changeTagBase = (value: string) => {
    setTagBase(value);
    setDuplicateTag(false);
    update('tagNumber', value.trim() ? `${tagPrefix}-${value.trim()}` : '');
  };
  const changeType = (value: CreateLivestockRequest['type']) => {
    update('type', value);
    update('tagNumber', tagBase.trim() ? `${tagTypeCodes[value]}-${tagBase.trim()}` : '');
    setDuplicateTag(false);
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tagNumber = generatedTag;
    if (!tagNumber) return;
    try {
      const existing = await findLivestock({ search: tagNumber, page: 1, pageSize: 100 }).unwrap();
      if (existing.items.some((animal) => animal.tagNumber.trim().toLowerCase() === tagNumber.toLowerCase())) {
        setDuplicateTag(true);
        return;
      }
      await createLivestock({ ...form, tagNumber, photo: photoFile ?? undefined }).unwrap();
      onClose();
    } catch { /* API errors are shown in the form. */ }
  };
  return <div className="modal-backdrop-custom" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="register-title"><div className="form-dialog-header"><div><div className="eyebrow">{initialAnimal ? "COPY EXISTING RECORD" : "NEW FARM RECORD"}</div><h2 id="register-title">{initialAnimal ? "Register copied livestock" : "Register livestock"}</h2></div><button className="btn icon-button" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" /></button></div><form onSubmit={submit}><div className="form-dialog-body">{error && <div className="alert alert-danger">Unable to save this record. Verify the required fields and API connection.</div>}<div className="row g-3"><div className="col-12 col-md-6"><label className="form-label">Tag number *</label><div className="input-group"><span className="input-group-text" id="tag-type-prefix">{tagPrefix}-</span><input className="form-control" required value={tagBase} onChange={(e) => changeTagBase(e.target.value)} placeholder="e.g. 001" aria-describedby="tag-type-prefix" /></div><small className="text-secondary">The animal type prefix is generated automatically and cannot be edited.</small>{duplicateTag && <div className="text-danger small mt-1">This tag number already exists. Enter a different number.</div>}</div><div className="col-12 col-md-6"><label className="form-label">Animal name *</label><input className="form-control" required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Bessie" /></div><div className="col-12 col-md-6"><label className="form-label">Type *</label><select className="form-select" value={form.type} onChange={(e) => changeType(e.target.value as CreateLivestockRequest['type'])}>{['Cow','Duck','Pig','Chicken','Goat'].map((x) => <option key={x}>{x}</option>)}</select></div><div className="col-12 col-md-6"><label className="form-label">Gender *</label><select className="form-select" value={form.gender} onChange={(e) => update('gender', e.target.value as CreateLivestockRequest['gender'])}>{['Unknown','Male','Female'].map((x) => <option key={x}>{x}</option>)}</select></div><div className="col-12 col-md-6"><label className="form-label">Breed</label><input className="form-control" value={form.breed ?? ''} onChange={(e) => update('breed', e.target.value)} placeholder="e.g. Angus" /></div><div className="col-12 col-md-6"><label className="form-label">Current weight (kg)</label><input className="form-control" type="number" min="0.01" step="0.01" value={form.currentWeight ?? ''} onChange={(e) => update('currentWeight', e.target.value === '' ? undefined : Number(e.target.value))} /></div><div className="col-12 col-md-6"><label className="form-label">Date of birth</label><input className="form-control" type="date" value={form.birthDate ?? ''} onChange={(e) => update('birthDate', e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Date acquired</label><input className="form-control" type="date" value={form.dateAcquired ?? ''} onChange={(e) => update('dateAcquired', e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Acquisition cost (₱)</label><input className="form-control" type="number" min="0" step="0.01" value={form.acquisitionCost ?? ''} onChange={(e) => update('acquisitionCost', e.target.value === '' ? undefined : Number(e.target.value))} /></div><div className="col-12 col-md-6"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={(e) => update('status', e.target.value as NonNullable<CreateLivestockRequest['status']>)}>{['Active','Sold','Deceased','Transferred'].map((x) => <option key={x}>{x}</option>)}</select></div><div className="col-12"><label className="form-label">Animal photo (optional)</label><input className="form-control" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)} /><small className="text-secondary">JPEG, PNG, or WebP. Maximum 5 MB.</small></div><div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={form.notes ?? ''} onChange={(e) => update('notes', e.target.value)} placeholder="Additional details..." /></div></div></div><div className="form-dialog-footer"><button type="button" className="btn btn-light border" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-success" disabled={isLoading}>{isLoading && <span className="spinner-border spinner-border-sm me-2" />}{initialAnimal ? 'Create livestock' : 'Save livestock'}</button></div></form></div></div>;
}


function LivestockDetails({ animal, onClose, onEdit }: { animal: Livestock; onClose: () => void; onEdit: () => void }) {
  const [uploadPhoto, { isLoading, error }] = useUploadLivestockPhotoMutation();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  const photoUrl = animal.photoUrl ? apiBaseUrl + animal.photoUrl : null;
  const savePhoto = async () => {
    if (!photoFile) return;
    await uploadPhoto({ id: animal.id, file: photoFile }).unwrap();
    onClose();
  };
  return <div className="modal-backdrop-custom" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="form-dialog livestock-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="livestock-detail-title">
      <div className="form-dialog-header"><div><div className="eyebrow">LIVESTOCK PROFILE</div><h2 id="livestock-detail-title">{animal.name}</h2></div><button className="btn icon-button" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" /></button></div>
      <div className="form-dialog-body">
        {photoUrl ? <img className="livestock-detail-photo" src={photoUrl} alt={animal.name} /> : <div className="livestock-detail-photo livestock-detail-photo-empty"><i className="bi bi-camera" /><span>No photo uploaded</span></div>}
        <div className="row g-3 mt-1">
          <div className="col-6"><small>Display number</small><strong>#{String(animal.displayNumber).padStart(4, '0')}</strong></div>
          <div className="col-6"><small>Tag number</small><strong>{animal.tagNumber}</strong></div>
          <div className="col-6"><small>Type</small><strong>{animal.type}</strong></div>
          <div className="col-6"><small>Breed</small><strong>{animal.breed || '—'}</strong></div>
          <div className="col-6"><small>Gender</small><strong>{animal.gender}</strong></div>
          <div className="col-6"><small>Current weight</small><strong>{animal.currentWeight != null ? animal.currentWeight + ' kg' : '—'}</strong></div>
          <div className="col-12"><label className="form-label">Upload or replace photo</label><input className="form-control" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)} /><small className="text-secondary">JPEG, PNG, or WebP. Maximum 5 MB.</small></div>
          {error && <div className="col-12"><div className="alert alert-danger mb-0">Photo upload failed. Check the API and S3 configuration.</div></div>}
        </div>
      </div>
      <div className="form-dialog-footer"><button className="btn btn-light border" onClick={onClose}>Close</button><button className="btn btn-outline-success" onClick={onEdit}><i className="bi bi-pencil me-2" />Edit profile</button><button className="btn btn-success" disabled={!photoFile || isLoading} onClick={savePhoto}>{isLoading ? 'Uploading...' : 'Save photo'}</button></div>
    </div>
  </div>;
}


function LivestockEditForm({ animal, onClose }: { animal: Livestock; onClose: () => void }) {
  const [updateLivestock, { isLoading, error }] = useUpdateLivestockMutation();
  const [form, setForm] = useState({
    name: animal.name,
    gender: animal.gender,
    breed: animal.breed ?? '',
    birthDate: animal.birthDate?.slice(0, 10) ?? '',
    dateAcquired: animal.dateAcquired?.slice(0, 10) ?? '',
    acquisitionCost: animal.acquisitionCost?.toString() ?? '',
    currentWeight: animal.currentWeight?.toString() ?? '',
    status: animal.status,
    notes: animal.notes ?? '',
  });
  const update = (key: keyof typeof form, value: string) => setForm((old) => ({ ...old, [key]: value }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateLivestock({
        id: animal.id,
        body: {
          name: form.name.trim(),
          gender: form.gender as Livestock['gender'],
          breed: form.breed.trim() || undefined,
          birthDate: form.birthDate || undefined,
          dateAcquired: form.dateAcquired || undefined,
          acquisitionCost: form.acquisitionCost === '' ? undefined : Number(form.acquisitionCost),
          currentWeight: form.currentWeight === '' ? undefined : Number(form.currentWeight),
          status: form.status as Livestock['status'],
          notes: form.notes.trim() || undefined,
        },
      }).unwrap();
      onClose();
    } catch { /* The form displays the API error. */ }
  };
  return <div className="modal-backdrop-custom" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-livestock-title">
      <div className="form-dialog-header"><div><div className="eyebrow">UPDATE FARM RECORD</div><h2 id="edit-livestock-title">Edit {animal.name}</h2></div><button className="btn icon-button" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" /></button></div>
      <form onSubmit={submit}>
        <div className="form-dialog-body">
          <div className="alert alert-light border py-2"><strong>{animal.tagNumber}</strong><span className="text-secondary ms-2">Tag number and livestock type cannot be changed.</span></div>
          {error && <div className="alert alert-danger">Unable to update this livestock record. Check the API response and try again.</div>}
          <div className="row g-3">
            <div className="col-12 col-md-6"><label className="form-label">Animal name *</label><input className="form-control" required value={form.name} onChange={(e) => update('name', e.target.value)} /></div>
            <div className="col-12 col-md-6"><label className="form-label">Gender *</label><select className="form-select" value={form.gender} onChange={(e) => update('gender', e.target.value)}>{['Unknown','Male','Female'].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div className="col-12 col-md-6"><label className="form-label">Breed</label><input className="form-control" value={form.breed} onChange={(e) => update('breed', e.target.value)} /></div>
            <div className="col-12 col-md-6"><label className="form-label">Current weight (kg)</label><input className="form-control" type="number" min="0.01" step="0.01" value={form.currentWeight} onChange={(e) => update('currentWeight', e.target.value)} /></div>
            <div className="col-12 col-md-6"><label className="form-label">Date of birth</label><input className="form-control" type="date" value={form.birthDate} onChange={(e) => update('birthDate', e.target.value)} /></div>
            <div className="col-12 col-md-6"><label className="form-label">Date acquired</label><input className="form-control" type="date" value={form.dateAcquired} onChange={(e) => update('dateAcquired', e.target.value)} /></div>
            <div className="col-12 col-md-6"><label className="form-label">Acquisition cost (₱)</label><input className="form-control" type="number" min="0" step="0.01" value={form.acquisitionCost} onChange={(e) => update('acquisitionCost', e.target.value)} /></div>
            <div className="col-12 col-md-6"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={(e) => update('status', e.target.value)}>{['Active','Sold','Deceased','Transferred'].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows={3} value={form.notes} onChange={(e) => update('notes', e.target.value)} /></div>
          </div>
        </div>
        <div className="form-dialog-footer"><button type="button" className="btn btn-light border" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-success" disabled={isLoading || !form.name.trim()}>{isLoading ? 'Saving...' : 'Save changes'}</button></div>
      </form>
    </div>
  </div>;
}


function HealthRecordsPage() {
  const { data: livestockData, isLoading: livestockLoading } = useGetLivestockQuery({ page: 1, pageSize: 100 });
  const animals = livestockData?.items ?? [];
  const [selectedId, setSelectedId] = useState('');
  const [tab, setTab] = useState<'records' | 'preventive'>('records');
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [showTreatmentForm, setShowTreatmentForm] = useState(false);
  const livestockId = selectedId || animals[0]?.id || '';
  const animal = animals.find(x => x.id === livestockId);
  const { data: records = [], isLoading: recordsLoading, error: recordsError } = useGetHealthRecordsQuery(livestockId, { skip: !livestockId });
  const { data: treatments = [], isLoading: treatmentsLoading, error: treatmentsError } = useGetPreventiveTreatmentsQuery(livestockId, { skip: !livestockId });
  const upcoming = [
    ...records.filter(x => x.followUpDate && x.status !== 'Resolved').map(x => ({date:x.followUpDate!, label:'Follow-up'})),
    ...treatments.filter(x => x.nextDueDate).map(x => ({date:x.nextDueDate!, label:'Preventive treatment'}))
  ].sort((a,b)=>a.date.localeCompare(b.date))[0];
  return <>
    <PageHeading eyebrow="ANIMAL CARE" title="Health records" subtitle="Track health concerns, treatments, vaccinations, and deworming for each animal." />
    <section className="content-card health-records-panel">
      <div className="health-toolbar">
        <div><label className="form-label mb-1">Select livestock</label><select className="form-select health-animal-select" value={livestockId} onChange={e=>setSelectedId(e.target.value)} disabled={livestockLoading||!animals.length}><option value="">Select an animal</option>{animals.map(x=><option key={x.id} value={x.id}>{x.tagNumber} — {x.name} ({x.type})</option>)}</select></div>
        {animal && <div className="health-animal-summary"><span className="health-animal-icon"><i className="bi bi-heart-pulse" /></span><span><strong>{animal.name}</strong><small>{animal.tagNumber} · {animal.type} · {animal.status}</small></span></div>}
      </div>
      {!livestockLoading && !animals.length && <div className="empty-state"><div className="empty-icon"><i className="bi bi-clipboard2-pulse" /></div><strong>No livestock available</strong><span>Register an animal before adding health records.</span></div>}
      {animal && <>
        <div className="row g-3 health-summary-cards">
          <div className="col-12 col-md-4"><div className="health-summary-card"><span className="health-summary-icon green"><i className="bi bi-journal-medical" /></span><div><small>Health cases</small><strong>{records.length}</strong></div></div></div>
          <div className="col-12 col-md-4"><div className="health-summary-card"><span className="health-summary-icon blue"><i className="bi bi-shield-plus" /></span><div><small>Preventive treatments</small><strong>{treatments.length}</strong></div></div></div>
          <div className="col-12 col-md-4"><div className="health-summary-card"><span className="health-summary-icon amber"><i className="bi bi-calendar-check" /></span><div><small>Next scheduled date</small><strong>{upcoming ? new Date(upcoming.date).toLocaleDateString() : 'Not set'}</strong><small>{upcoming?.label ?? 'No upcoming schedule'}</small></div></div></div>
        </div>
        <div className="health-content-heading"><div className="health-tabs" role="tablist" aria-label="Health record categories"><button className={tab==='records'?'active':''} onClick={()=>setTab('records')} role="tab" aria-selected={tab==='records'}><i className="bi bi-clipboard2-pulse me-2" />Health cases</button><button className={tab==='preventive'?'active':''} onClick={()=>setTab('preventive')} role="tab" aria-selected={tab==='preventive'}><i className="bi bi-shield-check me-2" />Vaccinations & deworming</button></div><button className="btn btn-success" onClick={()=>tab==='records'?setShowRecordForm(true):setShowTreatmentForm(true)}><i className="bi bi-plus-lg me-2" />{tab==='records'?'Add health record':'Add preventive treatment'}</button></div>
        {tab==='records' ? <section className="health-list">
          {recordsError && <div className="alert alert-warning">Unable to load health records. Check the API connection.</div>}
          {recordsLoading ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success" />Loading health records...</div> : records.length ? records.map(x=><article className="health-record-item" key={x.id}><div className="health-record-date"><strong>{new Date(x.recordDate).toLocaleDateString()}</strong><small>{new Date(x.recordDate).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small></div><div className="health-record-main"><div className="d-flex align-items-center gap-2 flex-wrap"><strong>{x.healthIssue}</strong><span className={'health-status-pill '+x.status.toLowerCase()}>{x.status}</span></div>{x.symptoms&&<p><b>Symptoms:</b> {x.symptoms}</p>}{x.diagnosis&&<p><b>Diagnosis:</b> {x.diagnosis}</p>}{x.treatment&&<p><b>Treatment:</b> {x.treatment}</p>}{x.medication&&<p><b>Medication:</b> {x.medication}{x.dosage?' · '+x.dosage:''}</p>}{x.veterinarian&&<p><b>Veterinarian:</b> {x.veterinarian}</p>}{x.followUpDate&&<p className="health-follow-up"><i className="bi bi-calendar-event me-1" />Follow-up: {new Date(x.followUpDate).toLocaleDateString()}</p>}{x.notes&&<p className="health-record-notes">{x.notes}</p>}</div></article>) : <div className="empty-state"><div className="empty-icon"><i className="bi bi-clipboard2-plus" /></div><strong>No health cases recorded</strong><span>Record symptoms, diagnosis, treatments, and veterinary visits here.</span></div>}
        </section> : <section className="health-list">
          {treatmentsError && <div className="alert alert-warning">Unable to load preventive treatments. Check the API connection.</div>}
          {treatmentsLoading ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success" />Loading preventive treatments...</div> : treatments.length ? treatments.map(x=><article className="health-record-item" key={x.id}><div className="health-record-date"><strong>{new Date(x.dateAdministered).toLocaleDateString()}</strong><small>Administered</small></div><div className="health-record-main"><div className="d-flex align-items-center gap-2 flex-wrap"><strong>{x.productName}</strong><span className="health-status-pill preventive">{x.treatmentType}</span></div>{x.dosage&&<p><b>Dosage:</b> {x.dosage}</p>}{x.administeredBy&&<p><b>Administered by:</b> {x.administeredBy}</p>}{x.batchNumber&&<p><b>Batch no.:</b> {x.batchNumber}</p>}{x.nextDueDate&&<p className="health-follow-up"><i className="bi bi-calendar-event me-1" />Next due: {new Date(x.nextDueDate).toLocaleDateString()}</p>}{x.notes&&<p className="health-record-notes">{x.notes}</p>}</div></article>) : <div className="empty-state"><div className="empty-icon"><i className="bi bi-shield-plus" /></div><strong>No preventive treatments recorded</strong><span>Track vaccinations, deworming, and their next due dates.</span></div>}
        </section>}
      </>}
    </section>
    {showRecordForm&&animal&&<HealthRecordForm livestockId={animal.id} onClose={()=>setShowRecordForm(false)} />}
    {showTreatmentForm&&animal&&<PreventiveTreatmentForm livestockId={animal.id} onClose={()=>setShowTreatmentForm(false)} />}
  </>;
}

function HealthRecordForm({livestockId,onClose}:{livestockId:string;onClose:()=>void}) {
  const [createRecord,{isLoading,error}]=useCreateHealthRecordMutation();
  const [form,setForm]=useState({healthIssue:'',recordDate:new Date().toISOString().slice(0,16),symptoms:'',diagnosis:'',treatment:'',medication:'',dosage:'',veterinarian:'',followUpDate:'',status:'Open' as HealthRecordStatus,notes:''});
  const update=(key:keyof typeof form,value:string)=>setForm(old=>({...old,[key]:value}));
  const submit=async(e:React.FormEvent)=>{e.preventDefault();try{await createRecord({livestockId,body:{...form,recordDate:new Date(form.recordDate).toISOString(),followUpDate:form.followUpDate||undefined,symptoms:form.symptoms||undefined,diagnosis:form.diagnosis||undefined,treatment:form.treatment||undefined,medication:form.medication||undefined,dosage:form.dosage||undefined,veterinarian:form.veterinarian||undefined,notes:form.notes||undefined}}).unwrap();onClose();}catch{/* Display the API error below. */}};
  return <div className="modal-backdrop-custom" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="health-record-title"><div className="form-dialog-header"><div><div className="eyebrow">ANIMAL CARE</div><h2 id="health-record-title">Add health record</h2></div><button className="btn icon-button" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" /></button></div><form onSubmit={submit}><div className="form-dialog-body">{error&&<div className="alert alert-danger">Unable to save health record. Check the details and API connection.</div>}<div className="row g-3"><div className="col-12 col-md-6"><label className="form-label">Health issue *</label><input className="form-control" required value={form.healthIssue} onChange={e=>update('healthIssue',e.target.value)} placeholder="e.g. Loss of appetite" /></div><div className="col-12 col-md-6"><label className="form-label">Record date *</label><input className="form-control" type="datetime-local" required value={form.recordDate} onChange={e=>update('recordDate',e.target.value)} /></div><div className="col-12"><label className="form-label">Symptoms</label><textarea className="form-control" rows={2} value={form.symptoms} onChange={e=>update('symptoms',e.target.value)} /></div><div className="col-12"><label className="form-label">Diagnosis</label><textarea className="form-control" rows={2} value={form.diagnosis} onChange={e=>update('diagnosis',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Treatment</label><input className="form-control" value={form.treatment} onChange={e=>update('treatment',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Medication</label><input className="form-control" value={form.medication} onChange={e=>update('medication',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Dosage</label><input className="form-control" value={form.dosage} onChange={e=>update('dosage',e.target.value)} placeholder="e.g. 5 ml" /></div><div className="col-12 col-md-6"><label className="form-label">Veterinarian / attended by</label><input className="form-control" value={form.veterinarian} onChange={e=>update('veterinarian',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Follow-up date</label><input className="form-control" type="date" value={form.followUpDate} onChange={e=>update('followUpDate',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={e=>update('status',e.target.value)}>{['Open','Recovering','Resolved'].map(x=><option key={x}>{x}</option>)}</select></div><div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={form.notes} onChange={e=>update('notes',e.target.value)} /></div></div></div><div className="form-dialog-footer"><button type="button" className="btn btn-light border" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-success" disabled={isLoading||!form.healthIssue.trim()}>{isLoading?'Saving...':'Save health record'}</button></div></form></div></div>;
}

function PreventiveTreatmentForm({livestockId,onClose}:{livestockId:string;onClose:()=>void}) {
  const [createTreatment,{isLoading,error}]=useCreatePreventiveTreatmentMutation();
  const [form,setForm]=useState({treatmentType:'Vaccine' as PreventiveTreatmentType,productName:'',dateAdministered:new Date().toISOString().slice(0,10),dosage:'',administeredBy:'',batchNumber:'',nextDueDate:'',notes:''});
  const update=(key:keyof typeof form,value:string)=>setForm(old=>({...old,[key]:value}));
  const submit=async(e:React.FormEvent)=>{e.preventDefault();try{await createTreatment({livestockId,body:{...form,nextDueDate:form.nextDueDate||undefined,dosage:form.dosage||undefined,administeredBy:form.administeredBy||undefined,batchNumber:form.batchNumber||undefined,notes:form.notes||undefined}}).unwrap();onClose();}catch{/* Display the API error below. */}};
  return <div className="modal-backdrop-custom" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="preventive-title"><div className="form-dialog-header"><div><div className="eyebrow">PREVENTIVE CARE</div><h2 id="preventive-title">Add vaccination / deworming</h2></div><button className="btn icon-button" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" /></button></div><form onSubmit={submit}><div className="form-dialog-body">{error&&<div className="alert alert-danger">Unable to save preventive treatment. Check the details and API connection.</div>}<div className="row g-3"><div className="col-12 col-md-6"><label className="form-label">Treatment type *</label><select className="form-select" value={form.treatmentType} onChange={e=>update('treatmentType',e.target.value)}>{['Vaccine','Deworming','Other'].map(x=><option key={x}>{x}</option>)}</select></div><div className="col-12 col-md-6"><label className="form-label">Product / medicine *</label><input className="form-control" required value={form.productName} onChange={e=>update('productName',e.target.value)} placeholder="e.g. FMD vaccine" /></div><div className="col-12 col-md-6"><label className="form-label">Date administered *</label><input className="form-control" type="date" required value={form.dateAdministered} onChange={e=>update('dateAdministered',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Dosage</label><input className="form-control" value={form.dosage} onChange={e=>update('dosage',e.target.value)} placeholder="e.g. 2 ml" /></div><div className="col-12 col-md-6"><label className="form-label">Administered by</label><input className="form-control" value={form.administeredBy} onChange={e=>update('administeredBy',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Batch number</label><input className="form-control" value={form.batchNumber} onChange={e=>update('batchNumber',e.target.value)} /></div><div className="col-12 col-md-6"><label className="form-label">Next due date</label><input className="form-control" type="date" value={form.nextDueDate} onChange={e=>update('nextDueDate',e.target.value)} /></div><div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={form.notes} onChange={e=>update('notes',e.target.value)} /></div></div></div><div className="form-dialog-footer"><button type="button" className="btn btn-light border" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-success" disabled={isLoading||!form.productName.trim()}>{isLoading?'Saving...':'Save treatment'}</button></div></form></div></div>;
}

function ComingSoon() { return <><PageHeading eyebrow="WORKSPACE" title="Coming soon" subtitle="This module is part of the FarmCentral roadmap." /><section className="content-card empty-state"><div className="empty-icon"><i className="bi bi-tools" /></div><strong>We’re preparing this module</strong><span>Livestock management is available now. More farm operations will be added next.</span></section></>; }

export default App;
