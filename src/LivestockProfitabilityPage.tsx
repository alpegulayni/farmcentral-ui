import { useEffect, useMemo, useRef, useState } from 'react';
import { useGetLivestockProfitabilityQuery, useGetProductionGroupsQuery, useGetLivestockSalesQuery, useGetLivestockQuery, useGetAllGeneralLivestockExpenseAllocationsQuery, useGetGeneralLivestockExpensesQuery, useAllocateGeneralLivestockExpenseMutation, useRemoveGeneralLivestockExpenseAllocationMutation, useRemoveAllGeneralLivestockExpenseAllocationsMutation, useGetLivestockIncomeCalculationsQuery, useCreateLivestockIncomeCalculationMutation, useDeleteLivestockIncomeCalculationMutation, useUpdateLivestockIncomeCalculationMutation } from './app/services/farmCentralApi';
import type { ProductionGroup } from './app/services/farmCentralApi';

const money = (value?: number | null) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(value ?? 0);

export default function LivestockProfitabilityPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [groupId, setGroupId] = useState('');
  const [livestockType, setLivestockType] = useState('');
  const [expanded, setExpanded] = useState<string[]>([]);
  const [selectedSaleKeys, setSelectedSaleKeys] = useState<string[]>([]);
  const [selectedExpenseIds, setSelectedExpenseIds] = useState<string[]>([]);
  const [salesDropdownOpen, setSalesDropdownOpen] = useState(false);
  const [expensesDropdownOpen, setExpensesDropdownOpen] = useState(false);
  const [allocationMessage, setAllocationMessage] = useState('');
  const [allocationError, setAllocationError] = useState('');
  const [allocationActionMessage, setAllocationActionMessage] = useState('');
  const [allocationActionError, setAllocationActionError] = useState('');
  const [pendingAllocationAction, setPendingAllocationAction] = useState<{ kind: 'single' | 'all'; expenseId: string; allocationId?: string; description: string } | null>(null);
  const [calculationSummary, setCalculationSummary] = useState<{ sales: number; animals: number; revenue: number; costs: number; profit: number; saleIds: string[] } | null>(null);
  const [calculationName, setCalculationName] = useState('');
  const [calculationDescription, setCalculationDescription] = useState('');
  const [historyMessage, setHistoryMessage] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [pendingDeleteCalculation, setPendingDeleteCalculation] = useState<{ id: string; name: string } | null>(null);
  const [viewCalculationId, setViewCalculationId] = useState<string | null>(null);
  const [editingCalculationId, setEditingCalculationId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSaleIds, setEditSaleIds] = useState<string[]>([]);
  const salesDropdownRef = useRef<HTMLDivElement>(null);
  const expensesDropdownRef = useRef<HTMLDivElement>(null);
  const params = useMemo(() => ({ from: from || undefined, to: to || undefined, groupId: groupId || undefined, livestockType: livestockType || undefined }), [from, to, groupId, livestockType]);
  const { data, isLoading, isFetching, isError, refetch } = useGetLivestockProfitabilityQuery(params);
  const { data: allProfitabilityData } = useGetLivestockProfitabilityQuery();
  const { data: groupsData = [] } = useGetProductionGroupsQuery();
  const { data: salesData = [], isLoading: loadingRecentSales, isError: recentSalesError } = useGetLivestockSalesQuery();
  const { data: livestockData } = useGetLivestockQuery({ page: 1, pageSize: 500 });
  const { data: allocationRows = [], isLoading: loadingAllocations, isError: allocationsError } = useGetAllGeneralLivestockExpenseAllocationsQuery();
  const { data: generalExpenses = [], isLoading: loadingExpenses } = useGetGeneralLivestockExpensesQuery();
  const [allocateExpense, { isLoading: savingAllocation }] = useAllocateGeneralLivestockExpenseMutation();
  const [removeAllocation, { isLoading: removingAllocation }] = useRemoveGeneralLivestockExpenseAllocationMutation();
  const [removeAllAllocations, { isLoading: removingAllAllocations }] = useRemoveAllGeneralLivestockExpenseAllocationsMutation();
  const { data: calculationHistory = [], isLoading: loadingCalculationHistory, refetch: refetchCalculationHistory } = useGetLivestockIncomeCalculationsQuery();
  const [createCalculation, { isLoading: savingCalculation }] = useCreateLivestockIncomeCalculationMutation();
  const [deleteCalculation, { isLoading: deletingCalculation }] = useDeleteLivestockIncomeCalculationMutation();
  const [updateCalculation, { isLoading: updatingCalculation }] = useUpdateLivestockIncomeCalculationMutation();
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (salesDropdownRef.current && !salesDropdownRef.current.contains(target)) setSalesDropdownOpen(false);
      if (expensesDropdownRef.current && !expensesDropdownRef.current.contains(target)) setExpensesDropdownOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setSalesDropdownOpen(false); setExpensesDropdownOpen(false); }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => { document.removeEventListener('pointerdown', handlePointerDown); document.removeEventListener('keydown', handleKeyDown); };
  }, []);
  const animalById = useMemo(() => new Map((livestockData?.items ?? []).map(animal => [animal.id, animal])), [livestockData]);
  const recentSales = useMemo(() => {
    const grouped = new Map<string, {
      key: string;
      transactionDate: string;
      partyName?: string | null;
      referenceNumber?: string | null;
      notes?: string | null;
      group: string;
      animalCount: number;
      totalAmount: number;
      livestockIds: string[];
      saleIds: string[];
    }>();

    salesData.filter(sale => !sale.isVoided).forEach(sale => {
      // Bulk-sale fields are shared by all livestock included in the transaction.
      const key = [
        sale.transactionDate,
        sale.partyName ?? '',
        sale.referenceNumber ?? '',
        sale.notes ?? '',
      ].join('|');

      const animal = animalById.get(sale.livestockId);
      const current = grouped.get(key) ?? {
        key,
        transactionDate: sale.transactionDate,
        partyName: sale.partyName,
        referenceNumber: sale.referenceNumber,
        notes: sale.notes,
        group: sale.group ? sale.group.groupNumber + ' · ' + sale.group.name : 'No group',
        animalCount: 0,
        totalAmount: 0,
        livestockIds: [],
        saleIds: [],
      };

      current.animalCount += 1;
      current.totalAmount += sale.actualSellingPrice ?? 0;
      current.livestockIds.push(sale.livestockId);
      current.saleIds.push(sale.id);

      if (animal?.type && !current.group.includes(animal.type)) {
        current.group = current.group === 'No group'
          ? animal.type
          : current.group + ', ' + animal.type;
      }

      grouped.set(key, current);
    });

    return [...grouped.values()]
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
      .slice(0, 10);
  }, [salesData, animalById]);
  const savedSaleIds = useMemo(() => new Set(calculationHistory.flatMap(item => item.selectedSaleIds ?? [])), [calculationHistory]);
  const selectableRecentSales = recentSales.filter(sale => !sale.saleIds.some(id => savedSaleIds.has(id)));
  const groups: ProductionGroup[] = groupsData.map(x => 'group' in x ? x.group : x);
  const rows = data?.sales ?? [];
  const selectedSales = selectableRecentSales.filter(sale => selectedSaleKeys.includes(sale.key));
  const salesById = useMemo(() => new Map(salesData.map(sale => [sale.id, sale])), [salesData]);
  const profitabilityByLivestockId = useMemo(() => new Map((allProfitabilityData?.sales ?? []).map(row => [row.livestockId, row])), [allProfitabilityData]);
  const editingRecord = calculationHistory.find(item => item.id === editingCalculationId);
  const editAvailableSales = recentSales.filter(sale => sale.saleIds.every(id => !savedSaleIds.has(id) || (editingRecord?.selectedSaleIds ?? []).includes(id)));
  const editSelectedSales = editAvailableSales.filter(sale => sale.saleIds.some(id => editSaleIds.includes(id)));
  const editAnimalIds = [...new Set(editSelectedSales.flatMap(sale => sale.livestockIds))];
  const editRows = editAnimalIds.map(id => profitabilityByLivestockId.get(id)).filter((row): row is NonNullable<typeof row> => !!row);
  const editSummary = editRows.reduce((totals, row) => ({ revenue: totals.revenue + row.revenue, costs: totals.costs + row.totalCost }), { revenue: 0, costs: 0 });
  const beginEditCalculation = (item: typeof calculationHistory[number]) => {
    setEditingCalculationId(item.id); setViewCalculationId(item.id);
    setEditName(item.name); setEditDescription(item.description ?? '');
    setEditSaleIds(item.selectedSaleIds ?? []); setHistoryError(''); setHistoryMessage('');
  };
  const saveEditedCalculation = async () => {
    if (!editingRecord || !editName.trim() || editSelectedSales.length === 0 || editRows.length !== editAnimalIds.length) {
      setHistoryError('Enter a name and select sales with available profitability data before saving.'); return;
    }
    try {
      await updateCalculation({ id: editingRecord.id, body: {
        name: editName.trim(), description: editDescription.trim() || undefined,
        salesCount: editSelectedSales.length, animalCount: editAnimalIds.length,
        revenue: editSummary.revenue, costs: editSummary.costs,
        selectedSaleIds: [...new Set(editSelectedSales.flatMap(sale => sale.saleIds))],
      }}).unwrap();
      setHistoryMessage('Calculation updated and totals recalculated successfully.');
      setEditingCalculationId(null); setViewCalculationId(editingRecord.id);
      await refetchCalculationHistory();
    } catch { setHistoryError('Could not update this calculation. Please refresh and try again.'); }
  };
  const selectedExpenses = generalExpenses.filter(expense => selectedExpenseIds.includes(expense.id));
  const selectedAnimalIds = [...new Set(selectedSales.flatMap(sale => sale.livestockIds))];
  const selectedAnimalTypes = [...new Set(selectedAnimalIds.map(id => animalById.get(id)?.type).filter((type): type is NonNullable<typeof type> => type !== undefined))];
  const compatibleExpenses = generalExpenses.filter(expense => selectedAnimalTypes.length === 0 || (selectedAnimalTypes.length === 1 && selectedAnimalTypes[0] === expense.livestockType));
  const canSaveSelection = selectedSales.length > 0 && selectedAnimalIds.length > 0 && !!calculationName.trim() && (selectedExpenses.length === 0 || selectedExpenses.every(expense => expense.remainingAmount > 0 && (selectedAnimalTypes.length === 0 || (selectedAnimalTypes.length === 1 && selectedAnimalTypes[0] === expense.livestockType)))) && !savingAllocation && !savingCalculation;
  const toggle = (id: string) => setExpanded(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const undoAllocation = (expenseId: string, allocationId: string, description: string) => {
    setAllocationActionMessage('');
    setAllocationActionError('');
    setPendingAllocationAction({ kind: 'single', expenseId, allocationId, description });
  };
  const undoAllAllocations = (expenseId: string, description: string) => {
    setAllocationActionMessage('');
    setAllocationActionError('');
    setPendingAllocationAction({ kind: 'all', expenseId, description });
  };
  const confirmUndoAllocation = async () => {
    if (!pendingAllocationAction) return;
    const action = pendingAllocationAction;
    setPendingAllocationAction(null);
    setAllocationActionMessage('');
    setAllocationActionError('');
    try {
      if (action.kind === 'single' && action.allocationId) {
        const result = await removeAllocation({ expenseId: action.expenseId, allocationId: action.allocationId }).unwrap();
        setAllocationActionMessage('Allocation removed. ' + money(result.remainingAmount) + ' is now available for allocation again.');
      } else {
        const result = await removeAllAllocations(action.expenseId).unwrap();
        setAllocationActionMessage(result.removedCount + ' allocation(s) removed. ' + money(result.remainingAmount) + ' is available again.');
      }
    } catch {
      setAllocationActionError(action.kind === 'single' ? 'Could not remove this allocation. Refresh the page and try again.' : 'Could not undo all allocations for this expense. Refresh the page and try again.');
    }
  };
  const saveCalculationHistory = async (summary: { sales: number; animals: number; revenue: number; costs: number; profit: number; saleIds: string[] }) => {
    if (!calculationName.trim()) {
      setHistoryError('Enter a calculation name before saving.');
      return false;
    }
    setHistoryMessage('');
    setHistoryError('');
    try {
      await createCalculation({
        name: calculationName.trim(),
        description: calculationDescription.trim() || undefined,
        salesCount: summary.sales,
        animalCount: summary.animals,
        revenue: summary.revenue,
        costs: summary.costs,
        selectedSaleIds: summary.saleIds,
      }).unwrap();
      setHistoryMessage('Calculation saved successfully.');
      setCalculationName('');
      setCalculationDescription('');
      setSelectedSaleKeys([]);
      setCalculationSummary(null);
      await refetchCalculationHistory();
      return true;
    } catch {
      setHistoryError('The calculation was completed, but it could not be saved to history. Please retry saving it.');
      return false;
    }
  };
  const removeCalculationHistory = (id: string, name: string) => {
    setHistoryError('');
    setHistoryMessage('');
    setPendingDeleteCalculation({ id, name });
  };
  const confirmDeleteCalculation = async () => {
    if (!pendingDeleteCalculation) return;
    const { id } = pendingDeleteCalculation;
    setPendingDeleteCalculation(null);
    setHistoryError('');
    setHistoryMessage('');
    try {
      await deleteCalculation(id).unwrap();
      if (viewCalculationId === id) setViewCalculationId(null);
      if (editingCalculationId === id) setEditingCalculationId(null);
      setHistoryMessage('Saved calculation deleted. Original records remain unchanged.');
    } catch {
      setHistoryError('Could not delete this saved calculation.');
    }
  };
  const saveEqualAllocation = async () => {
    if (!canSaveSelection) return;
    setAllocationMessage('');
    setAllocationError('');
    setCalculationSummary(null);
    if (selectedExpenses.length === 0) {
      const selectedRows = (data?.sales ?? []).filter(row => selectedAnimalIds.includes(row.livestockId));
      if (selectedRows.length === 0) {
        setAllocationError('No profitability records were found for the selected sales. Clear the report date or livestock filters and try again.');
        return;
      }
      const summary = selectedRows.reduce((totals, row) => ({ revenue: totals.revenue + row.revenue, costs: totals.costs + row.totalCost, profit: totals.profit + row.profit }), { revenue: 0, costs: 0, profit: 0 });
      const calculatedSummary = { sales: selectedSales.length, animals: selectedRows.length, saleIds: [...new Set(selectedSales.flatMap(sale => sale.saleIds))], ...summary };
      setCalculationSummary(calculatedSummary);
      await saveCalculationHistory(calculatedSummary);
      setAllocationMessage('Sales-only actual income calculation has been saved. No general expense allocations were created.');
      setSalesDropdownOpen(false);
      setExpensesDropdownOpen(false);
      return;
    }
    try {
      for (const expense of selectedExpenses) {
        const totalCents = Math.round(expense.remainingAmount * 100);
        const baseCents = Math.floor(totalCents / selectedAnimalIds.length);
        const allocations = selectedAnimalIds.map((livestockId, index) => ({
          livestockId,
          amount: (index === selectedAnimalIds.length - 1 ? totalCents - baseCents * (selectedAnimalIds.length - 1) : baseCents) / 100,
          notes: 'Equal allocation across selected bulk sales: ' + selectedSales.map(sale => sale.referenceNumber || sale.transactionDate).join(', '),
        }));
        await allocateExpense({ id: expense.id, body: { allocations, allocationMethod: 'Equal' } }).unwrap();
      }
      const totalAllocated = selectedExpenses.reduce((sum, expense) => sum + expense.remainingAmount, 0);
      const refreshed = await refetch();
      const selectedRows = (refreshed.data?.sales ?? []).filter(row => selectedAnimalIds.includes(row.livestockId));
      if (selectedRows.length === 0) {
        setAllocationError('Allocations were saved, but no profitability records were returned for the selected animals. Clear the report filters and refresh to calculate the summary.');
        return;
      }
      const summary = selectedRows.reduce((totals, row) => ({ revenue: totals.revenue + row.revenue, costs: totals.costs + row.totalCost, profit: totals.profit + row.profit }), { revenue: 0, costs: 0, profit: 0 });
      const calculatedSummary = { sales: selectedSales.length, animals: selectedRows.length, saleIds: [...new Set(selectedSales.flatMap(sale => sale.saleIds))], ...summary };
      setCalculationSummary(calculatedSummary);
      await saveCalculationHistory(calculatedSummary);
      setAllocationMessage('Allocated ' + money(totalAllocated) + ' across ' + selectedAnimalIds.length + ' animals from ' + selectedSales.length + ' sales. The calculation has been saved and profitability summary refreshed.');
      setSalesDropdownOpen(false);
      setExpensesDropdownOpen(false);
    } catch (error: unknown) {
      const message = typeof error === 'object' && error !== null ? ('data' in error ? String((error as { data: unknown }).data) : 'message' in error ? String((error as { message: unknown }).message) : 'Could not save all allocations. Earlier expense allocations may already have been saved; refresh before retrying.') : 'Could not save all allocations. Earlier expense allocations may already have been saved; refresh before retrying.';
      setAllocationError(message);
    }
  };
  return <div className="profitability-page">
    <div className="page-heading"><div><div className="eyebrow">FINANCIAL PERFORMANCE</div><h1>Livestock profitability</h1><p>Crosscheck livestock sales against acquisition, feed, individual, group, and general expenses.</p></div><button className="btn btn-outline-secondary" onClick={() => refetch()}><i className={`bi bi-arrow-clockwise me-2 ${isFetching ? 'spin' : ''}`} />Refresh</button></div>
    <section className="content-card mb-3">
      <div className="toolbar flex-wrap">
        <div><label className="form-label mb-1">From</label><input className="form-control profitability-filter-control" type="date" value={from} max={to || undefined} onChange={e => setFrom(e.target.value)} /></div>
        <div><label className="form-label mb-1">To</label><input className="form-control profitability-filter-control" type="date" value={to} min={from || undefined} onChange={e => setTo(e.target.value)} /></div>
        <div><label className="form-label mb-1">Production group</label><select className="form-select filter-select profitability-filter-control" value={groupId} onChange={e => setGroupId(e.target.value)}><option value="">All groups</option>{groups.map(g => <option key={g.id} value={g.id}>{g.groupNumber} · {g.name}</option>)}</select></div>
        <div><label className="form-label mb-1">Livestock type</label><select className="form-select filter-select profitability-filter-control" value={livestockType} onChange={e => setLivestockType(e.target.value)}><option value="">All types</option>{['Cattle','Goat','Pig','Poultry','Fish','Sheep','Horse','Other'].map(x => <option key={x}>{x}</option>)}</select></div>
        <button className="btn profitability-clear-button align-self-end" onClick={() => { setFrom(''); setTo(''); setGroupId(''); setLivestockType(''); }}>Clear filters</button>
      </div>
      {from || to ? <div className="px-3 pb-2 small text-muted">Showing sales {from ? `from ${from}` : 'from all dates'} {to ? `through ${to}` : 'to present'}. Costs are counted up to each animal's sale date.</div> : null}
    </section>

    <section className="content-card mb-3">
      <div className="card-heading"><div><h2>Recent livestock sales</h2><p>Latest 10 sale transactions. Livestock sold together are combined into one entry.</p></div><span className="badge text-bg-light">{recentSales.length} transactions</span></div>
      {recentSalesError && <div className="alert alert-warning">Could not load recent sales. Check the livestock sales API and retry.</div>}
      {loadingRecentSales ? <div className="empty-state">Loading recent sales...</div> : recentSales.length === 0 ? <div className="empty-state"><strong>No completed sales yet</strong><span>New livestock sales will appear here.</span></div> :
        <div className="table-responsive"><table className="table livestock-table align-middle mb-0">
          <thead><tr><th>SALE DATE</th><th>SALE GROUP / TYPE</th><th>ANIMALS SOLD</th><th>BUYER</th><th>REFERENCE</th><th className="text-end">TOTAL SALE AMOUNT</th></tr></thead>
          <tbody>{recentSales.map(sale => <tr key={sale.key}>
            <td>{new Date(sale.transactionDate + 'T00:00:00').toLocaleDateString('en-PH')}</td>
            <td><strong>{sale.group}</strong>{sale.notes ? <small className="d-block text-muted">{sale.notes}</small> : null}</td>
            <td>{sale.animalCount} livestock</td>
            <td>{sale.partyName || '—'}</td>
            <td>{sale.referenceNumber || '—'}</td>
            <td className="text-end fw-semibold">{money(sale.totalAmount)}</td>
          </tr>)}</tbody>
        </table></div>
      }
    </section>
    <section className="content-card mb-3">
      <div className="card-heading"><div><h2>Calculate actual income</h2><p>Select one or more bulk sales to calculate their actual income after recorded costs. General expenses are optional; select them only when you want to allocate them across the selected animals.</p></div></div>
      {allocationMessage && <div className="alert alert-success mx-3">{allocationMessage}</div>}
      {allocationError && <div className="alert alert-danger mx-3">{String(allocationError)}</div>}
      {allocationActionMessage && <div className="alert alert-success mx-3">{allocationActionMessage}</div>}
      {allocationActionError && <div className="alert alert-danger mx-3">{allocationActionError}</div>}
      <div className="row g-3 p-3">
        <div className="col-12 col-lg-3">
          <label className="form-label d-block">Recent livestock sales</label>
          <div className="dropdown position-relative" ref={salesDropdownRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setSalesDropdownOpen(false); }}>
            <button type="button" className="form-select profitability-picker-trigger text-start d-flex justify-content-between align-items-center" onClick={() => setSalesDropdownOpen(open => !open)}><span>{selectedSales.length ? selectedSales.length + ' sale(s) selected' : 'Select sales'}</span><span className="text-muted">▾</span></button>
            {salesDropdownOpen && <div className="dropdown-menu profitability-picker-menu show w-100 p-2 shadow" style={{ maxHeight: 280, overflowY: 'auto' }}>
              {selectableRecentSales.length === 0 ? <small className="text-muted">{recentSales.length === 0 ? 'No recent sales available.' : 'All recent sales have already been saved in calculation history.'}</small> : selectableRecentSales.map(sale => (
                <label key={sale.key} className="dropdown-item-text profitability-picker-option d-flex align-items-start gap-2 py-2 border-bottom" style={{ cursor: 'pointer', whiteSpace: 'normal' }}>
                  <input className="form-check-input profitability-picker-checkbox mt-1" type="checkbox" checked={selectedSaleKeys.includes(sale.key)} onChange={() => setSelectedSaleKeys(current => current.includes(sale.key) ? current.filter(key => key !== sale.key) : [...current, sale.key])} />
                  <span><strong>{new Date(sale.transactionDate + 'T00:00:00').toLocaleDateString('en-PH')} · {sale.animalCount} animals</strong><small className="d-block text-muted">{sale.partyName || 'No buyer'} · {money(sale.totalAmount)}</small><small className="d-block text-muted">{sale.group}</small></span>
                </label>
              ))}
            </div>}
          </div>
          {selectedSales.length > 0 && <small className="text-muted d-block mt-1">{selectedSales.length} sales · {selectedAnimalIds.length} unique animals selected.</small>}
          {selectedSales.length > 0 && <div className="profitability-selected-list" aria-label="Selected sales">
            {selectedSales.map(sale => <div className="profitability-selected-chip" key={sale.key}>
              <span><strong>{new Date(sale.transactionDate + 'T00:00:00').toLocaleDateString('en-PH')}</strong><small>{sale.animalCount} animals · {money(sale.totalAmount)}</small></span>
              <button type="button" aria-label="Remove selected sale" title="Remove sale" onClick={() => { setSelectedSaleKeys(current => current.filter(key => key !== sale.key)); setCalculationSummary(null); }}><i className="bi bi-x-lg" /></button>
            </div>)}
          </div>}
        </div>
        <div className="col-12 col-lg-3">
          <label className="form-label d-block">General livestock expenses</label>
          <div className="dropdown position-relative" ref={expensesDropdownRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setExpensesDropdownOpen(false); }}>
            <button type="button" className="form-select text-start d-flex justify-content-between align-items-center" onClick={() => setExpensesDropdownOpen(open => !open)}><span>{selectedExpenses.length ? selectedExpenses.length + ' expense(s) selected' : 'Select expenses'}</span><span className="text-muted">▾</span></button>
            {expensesDropdownOpen && <div className="dropdown-menu profitability-picker-menu show w-100 p-2 shadow" style={{ maxHeight: 280, overflowY: 'auto' }}>
              {compatibleExpenses.length === 0 ? <small className="text-muted">No compatible general livestock expenses.</small> : compatibleExpenses.map(expense => (
                <label key={expense.id} className="dropdown-item-text profitability-picker-option d-flex align-items-start gap-2 py-2 border-bottom" style={{ cursor: 'pointer', whiteSpace: 'normal' }}>
                  <input className="form-check-input profitability-picker-checkbox mt-1" type="checkbox" disabled={expense.remainingAmount <= 0} checked={selectedExpenseIds.includes(expense.id)} onChange={() => setSelectedExpenseIds(current => current.includes(expense.id) ? current.filter(id => id !== expense.id) : [...current, expense.id])} />
                  <span><strong>{expense.description}</strong><small className="d-block text-muted">{expense.livestockType} · {money(expense.remainingAmount)} remaining of {money(expense.amount)}</small><small className="d-block text-muted">{expense.status === 'FullyAllocated' ? 'Fully allocated · Undo an allocation below to make it available again' : expense.status}</small></span>
                </label>
              ))}
            </div>}
          </div>
          {selectedExpenses.length > 0 && <small className="text-muted d-block mt-1">{selectedExpenses.length} expenses · Combined remaining {money(selectedExpenses.reduce((sum, expense) => sum + expense.remainingAmount, 0))}.</small>}
          {selectedExpenses.length > 0 && <div className="profitability-selected-list" aria-label="Selected general expenses">
            {selectedExpenses.map(expense => <div className="profitability-selected-chip" key={expense.id}>
              <span><strong>{expense.description}</strong><small>{expense.livestockType} · {money(expense.remainingAmount)} remaining</small></span>
              <button type="button" aria-label="Remove selected expense" title="Remove expense" onClick={() => setSelectedExpenseIds(current => current.filter(id => id !== expense.id))}><i className="bi bi-x-lg" /></button>
            </div>)}
          </div>}
          {loadingExpenses && <small className="text-muted">Loading expenses...</small>}
        </div>
        <div className="col-12 col-lg-2">
          <label className="form-label d-block">Calculation name *</label>
          <input className="form-control" maxLength={120} value={calculationName} onChange={e => setCalculationName(e.target.value)} placeholder="e.g. December sales" />
        </div>
        <div className="col-12 col-lg-2">
          <label className="form-label d-block">Description</label>
          <input className="form-control" maxLength={500} value={calculationDescription} onChange={e => setCalculationDescription(e.target.value)} placeholder="Optional notes" />
        </div>
        <div className="col-12 col-lg-2 d-flex align-items-end"><button className="btn btn-primary w-100" disabled={!canSaveSelection} onClick={saveEqualAllocation}>{savingAllocation || savingCalculation ? 'Saving calculation...' : selectedExpenses.length ? 'Save & Calculate' : 'Calculate & Save Income'}</button></div>
      </div>
      {selectedSales.length > 0 && selectedExpenses.length > 0 && <div className="px-3 pb-3 small text-muted">Each selected expense balance is divided equally across the {selectedAnimalIds.length} unique animals in the selected sales. Any rounding remainder is assigned to the final animal for each expense.</div>}

      {calculationSummary && <div className="profitability-calculation-summary mx-3 mb-3"><div><small>Selected sales</small><strong>{calculationSummary.sales}</strong></div><div><small>Animals included</small><strong>{calculationSummary.animals}</strong></div><div><small>Sales revenue</small><strong>{money(calculationSummary.revenue)}</strong></div><div><small>Recorded costs</small><strong>{money(calculationSummary.costs)}</strong></div><div className="profit"><small>Actual income</small><strong>{money(calculationSummary.profit)}</strong></div></div>}
    </section>
    <section className="content-card mb-3">
      <div className="card-heading"><div><h2>Actual income calculation history</h2><p>View, edit, and manage saved calculation snapshots.</p></div><button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => refetchCalculationHistory()}><i className="bi bi-arrow-clockwise me-1" />Refresh</button></div>
      {historyMessage && <div className="alert alert-success mx-3">{historyMessage}</div>}
      {historyError && <div className="alert alert-danger mx-3">{historyError}</div>}
      {loadingCalculationHistory ? <div className="empty-state">Loading calculation history...</div> : calculationHistory.length === 0 ? <div className="empty-state"><strong>No saved calculations yet</strong><span>Calculate actual income and save it to build your history.</span></div> :
        <div className="table-responsive"><table className="table livestock-table align-middle mb-0">
          <thead><tr><th>CALCULATION</th><th>DATE SAVED</th><th className="text-end">SALES</th><th className="text-end">ANIMALS</th><th className="text-end">REVENUE</th><th className="text-end">COSTS</th><th className="text-end">NET INCOME</th><th>ACTIONS</th></tr></thead>
          <tbody>{calculationHistory.map(item => <tr key={item.id}>
            <td><strong>{item.name}</strong>{item.description && <small className="d-block text-muted">{item.description}</small>}</td>
            <td>{new Date(item.calculatedAt).toLocaleString("en-PH")}</td><td className="text-end">{item.salesCount}</td><td className="text-end">{item.animalCount}</td>
            <td className="text-end">{money(item.revenue)}</td><td className="text-end">{money(item.costs)}</td><td className="text-end fw-semibold">{money(item.netIncome)}</td>
            <td className="text-nowrap">
              <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={() => { setViewCalculationId(viewCalculationId === item.id ? null : item.id); setEditingCalculationId(null); }}>{viewCalculationId === item.id ? 'Hide' : 'View details'}</button>
              <button type="button" className="btn btn-sm btn-outline-secondary me-1" onClick={() => beginEditCalculation(item)}>Edit</button>
              <button type="button" className="btn btn-sm btn-outline-danger" disabled={deletingCalculation} onClick={() => removeCalculationHistory(item.id, item.name)}>Delete</button>

            </td>
          </tr>)}</tbody>
        </table></div>
      }
      {viewCalculationId && calculationHistory.filter(item => item.id === viewCalculationId).map(item => <div className="p-3 border-top" key={item.id}>
        <div className="d-flex justify-content-between align-items-center mb-2"><h3 className="h6 mb-0">{item.name} — included sales</h3><span className="small text-muted">{item.selectedSaleIds?.length ?? 0} source sale records</span></div>
        <div className="table-responsive"><table className="table table-sm align-middle mb-0"><thead><tr><th>DATE</th><th>ANIMAL</th><th>BUYER</th><th className="text-end">SELLING PRICE</th><th className="text-end">RECORDED COST</th></tr></thead>
          <tbody>{(item.selectedSaleIds ?? []).map(id => { const sale = salesById.get(id); const animal = sale ? animalById.get(sale.livestockId) : undefined; const profit = sale ? profitabilityByLivestockId.get(sale.livestockId) : undefined; return <tr key={id}><td>{sale ? new Date(sale.transactionDate + 'T00:00:00').toLocaleDateString('en-PH') : 'Sale record unavailable'}</td><td>{animal?.name ?? animal?.tagNumber ?? sale?.livestockId ?? id}</td><td>{sale?.partyName || '—'}</td><td className="text-end">{sale ? money(sale.actualSellingPrice) : '—'}</td><td className="text-end">{profit ? money(profit.totalCost) : '—'}</td></tr>; })}</tbody>
        </table></div>
        {(() => {
          const selectedLivestockIds = new Set((item.selectedSaleIds ?? []).map(id => salesById.get(id)?.livestockId).filter((id): id is string => !!id));
          const selectedAllocations = allocationRows.filter(allocation => selectedLivestockIds.has(allocation.livestockId));
          return <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h4 className="h6 mb-0">General livestock expense allocations</h4>
              <strong>{money(selectedAllocations.reduce((total, row) => total + row.allocatedAmount, 0))}</strong>
            </div>
            {allocationsError && <div className="alert alert-warning">Could not load saved allocations. Check the general livestock expenses API and retry.</div>}
            {loadingAllocations ? <div className="empty-state">Loading saved allocations...</div> : selectedAllocations.length === 0 ? <div className="empty-state"><strong>No allocations for the selected sales</strong><span>Only allocations belonging to animals in this calculation are shown.</span></div> :
              <div className="table-responsive"><table className="table table-sm livestock-table align-middle mb-0">
                <thead><tr><th>ALLOCATED DATE</th><th>EXPENSE DATE</th><th>ANIMAL</th><th>TYPE</th><th>EXPENSE</th><th>CATEGORY</th><th className="text-end">ALLOCATED</th><th>METHOD / NOTES</th><th>ACTIONS</th></tr></thead>
                <tbody>{selectedAllocations.map(allocation => <tr key={allocation.id}>
                  <td>{new Date(allocation.allocatedAt).toLocaleDateString('en-PH')}</td><td>{new Date(allocation.expenseDate + 'T00:00:00').toLocaleDateString('en-PH')}</td>
                  <td><strong>{allocation.livestockName}</strong><small className="d-block text-muted">{allocation.tagNumber}</small></td><td>{allocation.livestockType}</td>
                  <td><strong>{allocation.description}</strong><small className="d-block text-muted">{money(allocation.expenseAmount)} original</small></td><td>{allocation.category}</td>
                  <td className="text-end fw-semibold">{money(allocation.allocatedAmount)}</td><td>{allocation.allocationMethod}{allocation.notes ? <small className="d-block text-muted">{allocation.notes}</small> : null}</td>
                  <td><div className="d-flex flex-column gap-1">
                    <button type="button" className="btn btn-sm btn-outline-danger" disabled={removingAllocation || removingAllAllocations} onClick={() => undoAllocation(allocation.generalLivestockExpenseId, allocation.id, allocation.description)}>Undo this</button>
                    {allocationRows.findIndex(row => row.generalLivestockExpenseId === allocation.generalLivestockExpenseId) === allocationRows.findIndex(row => row.id === allocation.id) && <button type="button" className="btn btn-sm btn-outline-warning" disabled={removingAllocation || removingAllAllocations} onClick={() => undoAllAllocations(allocation.generalLivestockExpenseId, allocation.description)}>Undo all for expense</button>}
                    {pendingAllocationAction?.expenseId === allocation.generalLivestockExpenseId && (pendingAllocationAction.kind === 'all' || pendingAllocationAction.allocationId === allocation.id) && <div className="border rounded p-2 mt-1">
                      <div className="small mb-2">{pendingAllocationAction.kind === 'all' ? 'Undo every allocation for this expense? The original expense will remain.' : 'Remove this allocation and return its amount to the expense balance?'}</div>
                      <div className="d-flex gap-2"><button type="button" className="btn btn-sm btn-danger" disabled={removingAllocation || removingAllAllocations} onClick={confirmUndoAllocation}>Confirm</button><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setPendingAllocationAction(null)}>Cancel</button></div>
                    </div>}
                  </div></td>
                </tr>)}</tbody>
              </table></div>
            }
          </div>;
        })()}
      </div>)}
      {editingCalculationId && editingRecord && <div className="p-3 border-top">
        <div className="d-flex justify-content-between align-items-center mb-3"><h3 className="h6 mb-0">Edit calculation: {editingRecord.name}</h3><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setEditingCalculationId(null)}>Cancel</button></div>
        <div className="row g-3 mb-3">
          <div className="col-md-4"><label className="form-label">Calculation name</label><input className="form-control" maxLength={120} value={editName} onChange={e => setEditName(e.target.value)} /></div>
          <div className="col-md-8"><label className="form-label">Description</label><input className="form-control" maxLength={500} value={editDescription} onChange={e => setEditDescription(e.target.value)} /></div>
        </div>
        <label className="form-label">Select sales</label>
        <div className="border rounded p-2 mb-3" style={{ maxHeight: 220, overflowY: 'auto' }}>
          {editAvailableSales.map(sale => <label key={sale.key} className="d-flex align-items-center gap-2 py-2 border-bottom"><input type="checkbox" className="form-check-input" checked={sale.saleIds.every(id => editSaleIds.includes(id))} onChange={() => setEditSaleIds(current => sale.saleIds.every(id => current.includes(id)) ? current.filter(id => !sale.saleIds.includes(id)) : [...current.filter(id => !sale.saleIds.includes(id)), ...sale.saleIds])} /><span>{new Date(sale.transactionDate + 'T00:00:00').toLocaleDateString('en-PH')} · {sale.animalCount} animals · {sale.partyName || 'No buyer'} · {money(sale.totalAmount)}</span></label>)}
          {editAvailableSales.length === 0 && <small className="text-muted">No eligible sales available.</small>}
        </div>
        <div className="profitability-calculation-summary mb-3"><div><small>Selected sales</small><strong>{editSelectedSales.length}</strong></div><div><small>Animals included</small><strong>{editAnimalIds.length}</strong></div><div><small>Sales revenue</small><strong>{money(editSummary.revenue)}</strong></div><div><small>Recorded costs</small><strong>{money(editSummary.costs)}</strong></div><div className="profit"><small>Actual income</small><strong>{money(editSummary.revenue - editSummary.costs)}</strong></div></div>
        {editRows.length !== editAnimalIds.length && <div className="alert alert-warning">Some selected animals have no profitability data. Refresh before editing this calculation.</div>}
        <button type="button" className="btn btn-primary" disabled={updatingCalculation || !editName.trim() || editSelectedSales.length === 0 || editRows.length !== editAnimalIds.length} onClick={saveEditedCalculation}>{updatingCalculation ? 'Updating...' : 'Save changes & recalculate'}</button>
      </div>}
    </section>
    {isError && <div className="alert alert-danger">Could not load profitability data. Check that the backend endpoint is deployed, then retry. <button className="btn btn-sm btn-outline-dark ms-2" onClick={() => refetch()}>Retry</button></div>}
    {isLoading ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success" /> Calculating livestock profitability...</div> : <>
      <div className="row g-3 mb-3">
        {[{label:'Sales revenue',value:money(data?.totalRevenue),icon:'bi-cash-stack',tone:'green'},{label:'Total costs',value:money(data?.totalCost),icon:'bi-wallet2',tone:'blue'},{label:'Actual net profit / loss',value:money(data?.netProfit),icon:'bi-graph-up-arrow',tone:(data?.netProfit ?? 0)>=0?'green':'amber'},{label:'Profit margin',value:`${(data?.profitMargin ?? 0).toFixed(2)}%`,icon:'bi-percent',tone:'purple'}].map(s=><div className="col-12 col-sm-6 col-xl-3" key={s.label}><div className="stat-card"><div className="d-flex justify-content-between align-items-start"><span className="stat-label">{s.label}</span><span className={`stat-icon ${s.tone}`}><i className={`bi ${s.icon}`} /></span></div><div className="stat-value">{s.value}</div><div className="stat-foot">{s.label==='Total costs'?'Acquisition + feed + direct + shared + allocated costs':s.label==='Actual net profit / loss'?'Revenue minus recorded costs':'Based on recorded livestock sales'}</div></div></div>)}
      </div>
      <section className="content-card mb-3">
        <div className="card-heading"><div><h2>Actual profit by animal</h2><p>{data?.totalSales ?? 0} sale records · Expand a row to inspect its cost breakdown.</p></div><span className="badge text-bg-light">PHP</span></div>
        {rows.length ? <div className="table-responsive"><table className="table livestock-table align-middle mb-0"><thead><tr><th>SALE DATE</th><th>ANIMAL</th><th>TYPE / GROUP</th><th className="text-end">REVENUE</th><th className="text-end">TOTAL COST</th><th className="text-end">NET PROFIT / LOSS</th><th className="text-end">MARGIN</th><th /></tr></thead><tbody>{rows.map(s=><><tr key={s.id}><td>{new Date(s.saleDate+'T00:00:00').toLocaleDateString('en-PH')}</td><td><strong>{s.name}</strong><small className="d-block text-muted">{s.tagNumber}</small></td><td>{s.livestockType}<small className="d-block text-muted">{s.group ? `${s.group.groupNumber} · ${s.group.name}` : 'No group'}</small></td><td className="text-end">{money(s.revenue)}</td><td className="text-end">{money(s.totalCost)}</td><td className={`text-end fw-semibold ${s.profit>=0?'text-success':'text-danger'}`}>{money(s.profit)}</td><td className="text-end">{s.profitMargin == null ? '—' : `${s.profitMargin.toFixed(2)}%`}</td><td className="text-end"><button className="btn btn-sm btn-outline-secondary" onClick={()=>toggle(s.id)}>{expanded.includes(s.id)?'Hide costs':'View costs'}</button></td></tr>{expanded.includes(s.id)&&<tr key={s.id+'-costs'}><td colSpan={8}><div className="p-2"><strong className="d-block mb-2">Cost breakdown</strong>{s.costBreakdown.length?<div className="table-responsive"><table className="table livestock-table table-sm mb-0"><thead><tr><th>Category</th><th>Source</th><th className="text-end">Amount</th></tr></thead><tbody>{s.costBreakdown.map((c,i)=><tr key={i}><td>{c.category}</td><td>{c.source}</td><td className="text-end">{money(c.amount)}</td></tr>)}</tbody></table></div>:<span className="text-muted">No costs recorded for this animal before its sale date.</span>}</div></td></tr>}</>)}</tbody></table></div>:<div className="empty-state"><div className="empty-icon"><i className="bi bi-graph-up" /></div><strong>No livestock sales in this filter</strong><span>Sales will appear here once recorded.</span></div>}
      </section>
      <section className="content-card">
        <div className="card-heading"><div><h2>Unallocated general expenses</h2><p>These amounts are not assigned to animals and are excluded from individual profit calculations.</p></div><strong>{money(data?.unallocatedGeneralExpenses)}</strong></div>
        {data?.unallocatedExpenses?.length ? <div className="table-responsive"><table className="table livestock-table align-middle mb-0"><thead><tr><th>TYPE</th><th>CATEGORY</th><th>DESCRIPTION</th><th className="text-end">UNALLOCATED</th></tr></thead><tbody>{data.unallocatedExpenses.map(x=><tr key={x.id}><td>{x.type}</td><td>{x.category}</td><td>{x.description}</td><td className="text-end">{money(x.amount)}</td></tr>)}</tbody></table></div>:<div className="empty-state py-3"><strong>No unallocated general expenses</strong><span>All matching general expenses are allocated.</span></div>}
      </section>
      <p className="small text-muted mt-3">Profit is calculated per sold animal as sale revenue less recorded costs up to its sale date. Unallocated general expenses are shown separately and are not deducted. Ensure each general expense is allocated only once. Figures depend on the completeness of your purchase, consumption, expense, and sale records.</p>
    </>}
    {pendingDeleteCalculation && <>
      <div className="modal fade show d-block production-confirm-modal" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="deleteCalculationModalTitle" onMouseDown={event => { if (event.target === event.currentTarget && !deletingCalculation) setPendingDeleteCalculation(null); }}>
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header d-flex align-items-center gap-3">
              <div className="production-confirm-icon"><i className="bi bi-trash3" /></div>
              <div className="flex-grow-1"><h5 className="modal-title mb-0" id="deleteCalculationModalTitle">Delete saved calculation?</h5><small>Confirm this action</small></div>
              <button type="button" className="btn-close btn-close-white" aria-label="Close" disabled={deletingCalculation} onClick={() => setPendingDeleteCalculation(null)} />
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete <strong>{pendingDeleteCalculation.name}</strong>?</p>
              <div className="production-confirm-note"><i className="bi bi-info-circle" /><span>This removes only the saved calculation snapshot. Original livestock sales and expenses will not be affected.</span></div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" disabled={deletingCalculation} onClick={() => setPendingDeleteCalculation(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" disabled={deletingCalculation} onClick={confirmDeleteCalculation}>{deletingCalculation ? <><span className="spinner-border spinner-border-sm me-2" />Deleting...</> : 'Delete calculation'}</button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show production-confirm-backdrop" />
    </>}
  </div>;
}
