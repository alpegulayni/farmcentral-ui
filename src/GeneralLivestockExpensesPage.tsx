import { useState, type FormEvent } from 'react';
import {
  useCreateGeneralLivestockExpenseMutation,
  useGetGeneralLivestockExpensesQuery,
  type GeneralLivestockType,
} from './app/services/farmCentralApi';

const types: GeneralLivestockType[] = ['Cattle', 'Goat', 'Pig', 'Poultry', 'Fish', 'Sheep', 'Horse', 'Other'];
const categories = ['Electricity', 'Water', 'Labor', 'Maintenance', 'Fuel', 'Transport', 'Other'];
const money = (amount: number) =>
  new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount);
const today = () => new Date().toISOString().slice(0, 10);

export default function GeneralLivestockExpensesPage() {
  const { data: expenses = [], isLoading, error, refetch, isFetching } = useGetGeneralLivestockExpensesQuery();
  const [createExpense, { isLoading: saving }] = useCreateGeneralLivestockExpenseMutation();
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    livestockType: 'Pig' as GeneralLivestockType,
    category: 'Electricity',
    description: '',
    amount: '',
    expenseDate: today(),
    supplierName: '',
    receiptNumber: '',
    notes: '',
  });

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const allocated = expenses.reduce((sum, expense) => sum + expense.allocatedAmount, 0);
  const remaining = expenses.reduce((sum, expense) => sum + expense.remainingAmount, 0);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      await createExpense({
        ...form,
        amount: Number(form.amount),
        supplierName: form.supplierName || undefined,
        receiptNumber: form.receiptNumber || undefined,
        notes: form.notes || undefined,
      }).unwrap();
      setShowForm(false);
      setForm({ ...form, description: '', amount: '', supplierName: '', receiptNumber: '', notes: '' });
      setMessage('General expense saved successfully.');
    } catch {
      setMessage('Unable to save the expense. Check the required fields and API connection.');
    }
  };

  const summaries = [
    { label: 'Recorded expenses', value: total, foot: `${expenses.length} ledger entries`, icon: 'bi-receipt', tone: 'green' },
    { label: 'Allocated', value: allocated, foot: 'Assigned to individual animals', icon: 'bi-diagram-3', tone: 'blue' },
    { label: 'Remaining balance', value: remaining, foot: 'Available for allocation', icon: 'bi-wallet2', tone: 'amber' },
  ];

  return (
    <div className="production-page general-expense-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">FARM FINANCES</div>
          <h1>General Livestock Expenses</h1>
          <p>Record farm-wide overhead by livestock type and track allocated balances.</p>
        </div>
        <button className="btn btn-success" onClick={() => setShowForm(true)}>
          <i className="bi bi-plus-lg me-2" />Add expense
        </button>
      </div>

      {message && <div className="alert alert-info py-2 general-expense-alert" role="status">{message}</div>}

      <div className="row g-3 general-expense-summary">
        {summaries.map((item) => (
          <div className="col-12 col-md-4" key={item.label}>
            <div className="stat-card general-expense-stat">
              <div className="general-expense-stat-top">
                <span className="stat-label">{item.label}</span>
                <span className={`general-expense-stat-icon ${item.tone}`}><i className={`bi ${item.icon}`} /></span>
              </div>
              <div className="stat-value">{money(item.value)}</div>
              <div className="stat-foot">{item.foot}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="content-card general-expense-ledger">
        <div className="card-heading">
          <div>
            <h2>Expense ledger</h2>
            <p>Separate from individual animal and production-group expenses.</p>
          </div>
          <button className="btn btn-outline-light btn-sm general-expense-refresh" onClick={() => refetch()} disabled={isFetching}>
            <i className={`bi bi-arrow-clockwise me-1 ${isFetching ? 'spin' : ''}`} />
            {isFetching ? 'Refreshing' : 'Refresh'}
          </button>
        </div>

        {error && <div className="alert alert-warning m-3">Could not load general livestock expenses. Confirm the backend is deployed and try again.</div>}
        {isLoading ? (
          <div className="empty-state">Loading expense ledger...</div>
        ) : expenses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><i className="bi bi-wallet2" /></div>
            <strong>No general expenses yet</strong>
            <span>Add electricity, water, labor, maintenance, fuel, and other overhead costs.</span>
          </div>
        ) : (
          <div className="table-responsive general-expense-table-wrap">
            <table className="table align-middle mb-0 general-expense-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Livestock type</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th className="text-end">Amount</th>
                  <th className="text-end">Allocated</th>
                  <th className="text-end">Remaining</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => {
                  const statusClass = expense.status === 'FullyAllocated'
                    ? 'complete'
                    : expense.status === 'PartiallyAllocated' ? 'partial' : 'pending';
                  const statusLabel = expense.status === 'FullyAllocated'
                    ? 'Fully allocated'
                    : expense.status === 'PartiallyAllocated' ? 'Partially allocated' : 'Pending';
                  return (
                    <tr key={expense.id}>
                      <td className="general-expense-date">{new Date(expense.expenseDate).toLocaleDateString('en-PH')}</td>
                      <td><span className="general-expense-type">{expense.livestockType}</span></td>
                      <td>{expense.category}</td>
                      <td className="general-expense-description">
                        <strong>{expense.description}</strong>
                        {expense.supplierName && <small>{expense.supplierName}</small>}
                      </td>
                      <td className="text-end general-expense-amount">{money(expense.amount)}</td>
                      <td className="text-end">{money(expense.allocatedAmount)}</td>
                      <td className="text-end general-expense-remaining">{money(expense.remainingAmount)}</td>
                      <td><span className={`general-expense-status ${statusClass}`}>{statusLabel}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="modal-backdrop-custom" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowForm(false);
        }}>
          <div className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="general-expense-title">
            <div className="form-dialog-header">
              <div><div className="eyebrow">NEW LEDGER ENTRY</div><h2 id="general-expense-title">Add general expense</h2></div>
              <button className="btn icon-button" onClick={() => setShowForm(false)} aria-label="Close"><i className="bi bi-x-lg" /></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-dialog-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Livestock type *</label>
                    <select className="form-select" value={form.livestockType} onChange={(event) => setForm({ ...form, livestockType: event.target.value as GeneralLivestockType })}>
                      {types.map((type) => <option key={type}>{type}</option>)}
                    </select>
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Category *</label>
                    <select className="form-select" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                      {categories.map((category) => <option key={category}>{category}</option>)}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Description *</label>
                    <input className="form-control" required maxLength={250} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Amount (₱) *</label>
                    <input className="form-control" type="number" min="0.01" step="0.01" required value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Expense date *</label>
                    <input className="form-control" type="date" required value={form.expenseDate} onChange={(event) => setForm({ ...form, expenseDate: event.target.value })} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Supplier / paid to</label>
                    <input className="form-control" value={form.supplierName} onChange={(event) => setForm({ ...form, supplierName: event.target.value })} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Receipt number</label>
                    <input className="form-control" value={form.receiptNumber} onChange={(event) => setForm({ ...form, receiptNumber: event.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Notes</label>
                    <textarea className="form-control" rows={2} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
                  </div>
                </div>
              </div>
              <div className="form-dialog-footer">
                <button type="button" className="btn btn-light border" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-success" disabled={saving || !form.description.trim()}>
                  {saving ? 'Saving...' : 'Save expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
