import { useMemo, useState } from 'react';
import { useCreateFeedingRecordMutation, useGetFeedingRecordsQuery, useGetLivestockQuery, type FeedingRecordType, type Livestock } from './app/services/farmCentralApi';

const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);

export default function FeedingPage() {
  const { data: livestockData, isLoading: loadingAnimals } = useGetLivestockQuery({ page: 1, pageSize: 200, status: 'Active' });
  const animals = livestockData?.items ?? [];
  const [selectedId, setSelectedId] = useState('');
  const activeId = selectedId || animals[0]?.id || '';
  const { data: records = [], isLoading, error } = useGetFeedingRecordsQuery(activeId, { skip: !activeId });
  const [createRecord, { isLoading: saving }] = useCreateFeedingRecordMutation();
  const [showForm, setShowForm] = useState(false);
  const [recordType, setRecordType] = useState<FeedingRecordType>('Completed');
  const [feedName, setFeedName] = useState('');
  const [feedingDate, setFeedingDate] = useState(today());
  const [feedingTime, setFeedingTime] = useState(nowTime());
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('kg');
  const [caretaker, setCaretaker] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const selectedAnimal = animals.find((animal) => animal.id === activeId);
  const summary = useMemo(() => ({
    scheduled: records.filter((x) => x.recordType === 'Scheduled').length,
    completed: records.filter((x) => x.recordType === 'Completed').length,
    total: records.filter((x) => x.recordType === 'Completed').reduce((sum, x) => sum + x.quantity, 0),
  }), [records]);

  const resetForm = () => {
    setFeedName(''); setQuantity('1'); setUnit('kg'); setCaretaker(''); setNotes('');
    setFeedingDate(today()); setFeedingTime(nowTime()); setRecordType('Completed'); setFormError('');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeId || !feedName.trim() || Number(quantity) <= 0) return;
    try {
      await createRecord({
        livestockId: activeId,
        body: {
          feedingDate, feedingTime, recordType, feedName: feedName.trim(),
          quantity: Number(quantity), unit, caretaker: caretaker.trim() || undefined,
          notes: notes.trim() || undefined,
        },
      }).unwrap();
      setShowForm(false); resetForm();
    } catch {
      setFormError('Unable to save the feeding record. Check the API connection and try again.');
    }
  };

  return <>
    <div className="page-heading">
      <div><div className="eyebrow">FARM OPERATIONS</div><h1>Feeding management</h1><p>Plan feeding times and keep a reliable record of what each animal receives.</p></div>
      <button className="btn btn-success" onClick={() => { resetForm(); setShowForm(true); }} disabled={!activeId}><i className="bi bi-plus-lg me-2" />Add feeding record</button>
    </div>
    <section className="content-card feeding-panel">
      <div className="feeding-toolbar">
        <div><label className="form-label" htmlFor="feeding-animal">Select animal</label>
          <select id="feeding-animal" className="form-select feeding-animal-select" value={activeId} onChange={(e) => setSelectedId(e.target.value)} disabled={loadingAnimals || !animals.length}>
            {animals.length === 0 && <option value="">No active livestock found</option>}
            {animals.map((animal: Livestock) => <option key={animal.id} value={animal.id}>{animal.name} · {animal.tagNumber}</option>)}
          </select>
        </div>
        {selectedAnimal && <div className="feeding-animal-chip"><span className="feeding-animal-icon"><i className="bi bi-basket2" /></span><span><strong>{selectedAnimal.name}</strong><small>{selectedAnimal.type} · #{String(selectedAnimal.displayNumber).padStart(4, '0')}</small></span></div>}
      </div>
      <div className="row g-3 feeding-summary">
        <div className="col-12 col-sm-4"><div className="feeding-stat"><span className="feeding-stat-icon blue"><i className="bi bi-calendar2-check" /></span><span><small>Scheduled</small><strong>{summary.scheduled}</strong></span></div></div>
        <div className="col-12 col-sm-4"><div className="feeding-stat"><span className="feeding-stat-icon green"><i className="bi bi-check2-circle" /></span><span><small>Completed</small><strong>{summary.completed}</strong></span></div></div>
        <div className="col-12 col-sm-4"><div className="feeding-stat"><span className="feeding-stat-icon amber"><i className="bi bi-box-seam" /></span><span><small>Total fed (recorded)</small><strong>{summary.total.toLocaleString(undefined, { maximumFractionDigits: 2 })} kg</strong></span></div></div>
      </div>
      <div className="feeding-list-heading"><div><h2>Feeding history</h2><p>Schedules and completed feedings for the selected animal</p></div></div>
      {error && <div className="alert alert-warning mt-3">Could not load feeding records. Confirm the backend is deployed and the database migration has been applied.</div>}
      {isLoading ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success" />Loading feeding records...</div>
        : records.length === 0 ? <div className="empty-state"><div className="empty-icon"><i className="bi bi-basket2" /></div><strong>No feeding records yet</strong><span>Add a schedule or log a completed feeding to get started.</span></div>
        : <div className="table-responsive"><table className="table livestock-table align-middle mb-0"><thead><tr><th>DATE & TIME</th><th>FEED</th><th>QUANTITY</th><th>CARETAKER</th><th>TYPE</th><th>NOTES</th></tr></thead><tbody>
          {records.map((record) => <tr key={record.id}><td><strong>{record.feedingDate}</strong><small className="d-block text-secondary">{record.feedingTime}</small></td><td>{record.feedName}</td><td>{record.quantity.toLocaleString()} {record.unit}</td><td>{record.caretaker || '—'}</td><td><span className={`feeding-record-pill ${record.recordType.toLowerCase()}`}>{record.recordType}</span></td><td>{record.notes || '—'}</td></tr>)}
        </tbody></table></div>}
    </section>
    {showForm && <div className="modal-backdrop-custom" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
      <div className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="feeding-form-title">
        <div className="form-dialog-header"><div><div className="eyebrow">FEEDING ACTIVITY</div><h2 id="feeding-form-title">Add feeding record</h2></div><button className="btn icon-button" onClick={() => setShowForm(false)} aria-label="Close"><i className="bi bi-x-lg" /></button></div>
        <form onSubmit={submit}><div className="form-dialog-body">
          {formError && <div className="alert alert-danger">{formError}</div>}
          <div className="row g-3">
            <div className="col-12"><label className="form-label">Record type *</label><select className="form-select" value={recordType} onChange={(e) => setRecordType(e.target.value as FeedingRecordType)}><option value="Completed">Completed feeding</option><option value="Scheduled">Feeding schedule</option></select></div>
            <div className="col-12"><label className="form-label">Feed name *</label><input className="form-control" required maxLength={150} value={feedName} onChange={(e) => setFeedName(e.target.value)} placeholder="e.g. Napier grass, cattle grower, rice bran" /></div>
            <div className="col-12 col-md-6"><label className="form-label">Date *</label><input className="form-control" type="date" required value={feedingDate} onChange={(e) => setFeedingDate(e.target.value)} /></div>
            <div className="col-12 col-md-6"><label className="form-label">Time *</label><input className="form-control" type="time" required value={feedingTime} onChange={(e) => setFeedingTime(e.target.value)} /></div>
            <div className="col-8 col-md-6"><label className="form-label">Quantity *</label><input className="form-control" type="number" min="0.01" step="0.01" required value={quantity} onChange={(e) => setQuantity(e.target.value)} /></div>
            <div className="col-4 col-md-6"><label className="form-label">Unit *</label><select className="form-select" value={unit} onChange={(e) => setUnit(e.target.value)}>{['kg','g','gram','sack','bundle','liter','ml','piece'].map((x) => <option key={x} value={x}>{x}</option>)}</select></div>
            <div className="col-12"><label className="form-label">Caretaker</label><input className="form-control" value={caretaker} onChange={(e) => setCaretaker(e.target.value)} placeholder="Person who handled the feeding" /></div>
            <div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." /></div>
          </div>
        </div><div className="form-dialog-footer"><button type="button" className="btn btn-light border" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn btn-success" disabled={saving}>{saving && <span className="spinner-border spinner-border-sm me-2" />}Save record</button></div></form>
      </div>
    </div>}
  </>;
}
