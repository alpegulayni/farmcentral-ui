import { useMemo, useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { useGetFarmLivestockPricingSettingsQuery, useGetLivestockPricingQuery, useGetLivestockSalesQuery, useGetLivestockQuery, useGetProductionGroupsQuery, useGetGroupMembersQuery, useSellLivestockMutation, useVoidLivestockSaleMutation } from './app/services/farmCentralApi';
import { parseAmountInput } from './utils/amountFormatting';

const money = (value?: number | null) => value == null ? '—' : new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(value);
const today = () => new Date().toISOString().slice(0, 10);
const formatWholePesoInput = (value: string) => value.replace(/[^0-9]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export default function LivestockSellingPage() {
  const { data: livestockData, isLoading: loadingLivestock, refetch } = useGetLivestockQuery({ page: 1, pageSize: 500 });
  const { data: pricingSettings, isLoading: loadingSettings } = useGetFarmLivestockPricingSettingsQuery();
  const pricingMargin = pricingSettings?.targetProfitMargin ?? undefined;
  const { data: pricingData, isLoading: loadingPricing, isError: pricingError, refetch: refetchPricing } = useGetLivestockPricingQuery({ targetProfitMargin: pricingMargin, includeGeneralExpenses: false, includeProductionFeed: true });
  const [salesGroupId, setSalesGroupId] = useState('');
  const [salesSort, setSalesSort] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'createdAt', direction: 'desc' });
  const [selectionGroupId, setSelectionGroupId] = useState('');
  const { data: selectedGroupMembers = [] } = useGetGroupMembersQuery(selectionGroupId || skipToken);
  const [livestockSort, setLivestockSort] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'animal', direction: 'asc' });
  const { data: groupsData = [] } = useGetProductionGroupsQuery();
  const { data: sales = [], isLoading: loadingSales } = useGetLivestockSalesQuery(salesGroupId ? { groupId: salesGroupId } : undefined);
  const groups = groupsData.map(item => 'group' in item ? item.group : item);
  const [sellLivestock, { isLoading: saving, error }] = useSellLivestockMutation();
  const [voidLivestockSale, { isLoading: voidingSale }] = useVoidLivestockSaleMutation();
  const [saleActionError, setSaleActionError] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [actualPrices, setActualPrices] = useState<Record<string, string>>({});
  const [saleDate, setSaleDate] = useState(today());
  const [buyerName, setBuyerName] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState('');
  const hasSuggestedPricing = pricingMargin != null;
  const pricingById = useMemo(() => new Map((pricingData?.items ?? []).map(x => [x.livestockId, x])), [pricingData]);
  const allAnimals = livestockData?.items ?? [];
  const animals = allAnimals.filter(x => x.status === 'Active');
  const animalById = new Map(allAnimals.map(x => [x.id, x]));
  const sortSalesBy = (key: string) => setSalesSort(current => ({
    key,
    direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
  }));
  const sortIndicator = (key: string, sort = salesSort) => sort.key !== key ? '↕' : sort.direction === 'asc' ? '↑' : '↓';
  const sortLivestockBy = (key: string) => setLivestockSort(current => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }));
  const groupMemberIds = useMemo(() => new Set(selectedGroupMembers.map(x => x.livestockId)), [selectedGroupMembers]);
  const filteredAnimals = selectionGroupId ? animals.filter(x => groupMemberIds.has(x.id)) : animals;
  const sortedAnimals = [...filteredAnimals].sort((a, b) => {
    const pricingA = pricingById.get(a.id);
    const pricingB = pricingById.get(b.id);
    const actualA = parseAmountInput(actualPrices[a.id] ?? '');
    const actualB = parseAmountInput(actualPrices[b.id] ?? '');
    const suggestedA = pricingA?.suggestedSellingAmount ?? 0;
    const suggestedB = pricingB?.suggestedSellingAmount ?? 0;
    const values: Record<string, [string | number, string | number]> = {
      animal: [a.name ?? '', b.name ?? ''], type: [a.type ?? '', b.type ?? ''],
      weight: [a.currentWeight ?? 0, b.currentWeight ?? 0], suggested: [suggestedA, suggestedB],
      actual: [actualA, actualB], difference: [actualA - suggestedA, actualB - suggestedB],
    };
    const [left, right] = values[livestockSort.key] ?? values.animal;
    const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), 'en', { sensitivity: 'base' });
    return livestockSort.direction === 'asc' ? result : -result;
  });
  const sortedSales = [...sales].sort((a, b) => {
    const animalA = animalById.get(a.livestockId);
    const animalB = animalById.get(b.livestockId);
    const values: Record<string, [string | number, string | number]> = {
      createdAt: [new Date(a.createdAt).getTime(), new Date(b.createdAt).getTime()],
      animal: [animalA?.name ?? a.livestockId, animalB?.name ?? b.livestockId],
      group: [a.group?.name ?? '', b.group?.name ?? ''],
      amount: [a.actualSellingPrice ?? 0, b.actualSellingPrice ?? 0],
      buyer: [a.partyName ?? '', b.partyName ?? ''],
      reference: [a.referenceNumber ?? '', b.referenceNumber ?? ''],
      status: [a.isVoided ? 'Not Sold' : 'Sold', b.isVoided ? 'Not Sold' : 'Sold'],
    };
    const [left, right] = values[salesSort.key] ?? values.createdAt;
    const result = typeof left === 'number' && typeof right === 'number'
      ? left - right
      : String(left).localeCompare(String(right), 'en', { sensitivity: 'base' });
    return salesSort.direction === 'asc' ? result : -result;
  });
  const selected = animals.filter(x => selectedIds.includes(x.id));
  const totalActual = selected.reduce((sum, x) => sum + parseAmountInput(actualPrices[x.id] ?? ''), 0);
  const totalSuggested = selected.reduce((sum, x) => sum + (pricingById.get(x.id)?.suggestedSellingAmount ?? 0), 0);
  const canSubmit = selected.length > 0 && selected.every(x => parseAmountInput(actualPrices[x.id] ?? '') > 0) && !!saleDate;

  const toggle = (id: string, checked: boolean) => {
    setSelectedIds(old => checked ? [...old, id] : old.filter(x => x !== id));
    if (checked) {
      const suggestion = pricingById.get(id)?.suggestedSellingAmount;
      setActualPrices(old => ({ ...old, [id]: old[id] ?? (suggestion != null ? formatWholePesoInput(String(Math.round(suggestion))) : '') }));
    }
  };
  const selectAll = (checked: boolean) => {
    const visibleIds = sortedAnimals.map(x => x.id);
    setSelectedIds(old => checked ? [...new Set([...old, ...visibleIds])] : old.filter(id => !visibleIds.includes(id)));
    if (checked) setActualPrices(old => {
      const next = { ...old };
      sortedAnimals.forEach(x => { const suggestion = pricingById.get(x.id)?.suggestedSellingAmount; if (next[x.id] == null && suggestion != null) next[x.id] = formatWholePesoInput(String(Math.round(suggestion))); });
      return next;
    });
  };
  const markNotSold = async (sale: (typeof sales)[number]) => {
    const animalName = animalById.get(sale.livestockId)?.name ?? 'this animal';
    if (!window.confirm('Mark the sale of ' + animalName + ' as Not Sold? The sale record will be retained for audit, and the animal will return to Active livestock.')) return;
    setSaleActionError('');
    try { await voidLivestockSale(sale.id).unwrap(); await refetch(); }
    catch { setSaleActionError('Could not reverse this sale. The animal status may have changed; refresh and try again.'); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSuccess('');
    try {
      const result = await sellLivestock({
        items: selected.map(x => ({ livestockId: x.id, actualSellingPrice: parseAmountInput(actualPrices[x.id]) })),
        saleDate, buyerName: buyerName.trim() || undefined, referenceNumber: referenceNumber.trim() || undefined, notes: notes.trim() || undefined,
      }).unwrap();
      setSuccess(`Successfully recorded ${result.soldCount} sale(s) totaling ${money(result.totalActualSellingAmount)}. The animals are now marked as Sold.`);
      setSelectedIds([]); setActualPrices({}); setBuyerName(''); setReferenceNumber(''); setNotes('');
      await refetch();
    } catch { /* API error is displayed below. */ }
  };

  return <div className="selling-page">
    <div className="page-heading"><div><div className="eyebrow">FARM FINANCES</div><h1>Livestock selling</h1><p>Record individual or bulk sales using Smart Pricing as your reference, then update each animal’s status to Sold.</p></div><button className="btn btn-outline-success" onClick={() => { void refetch(); void refetchPricing(); }}><i className="bi bi-arrow-clockwise me-2" />Refresh livestock</button></div>
    {success && <div className="alert alert-success">{success}</div>}
    {error && <div className="alert alert-danger">Could not record the sale. Check the backend livestock-selling API and make sure all selected animals are still active.</div>}
    {pricingError && <div className="alert alert-warning">Suggested prices could not be loaded. Check the Smart Pricing service and try refreshing.</div>}
    {!loadingSettings && !hasSuggestedPricing && !pricingError && <div className="alert alert-info selling-pricing-notice"><i className="bi bi-info-circle me-2" />No target profit margin is configured. Set one in <a href="/livestock-pricing">Smart Livestock Pricing</a> to calculate suggested selling prices. Actual selling prices can still be entered manually.</div>}
    <div className="row g-3 mb-3">
      <div className="col-12 col-md-4"><div className="selling-summary"><small>Selected animals</small><strong>{selected.length}</strong></div></div>
      <div className="col-12 col-md-4"><div className="selling-summary"><small>Suggested total</small><strong>{money(totalSuggested)}</strong></div></div>
      <div className="col-12 col-md-4"><div className="selling-summary"><small>Actual sale total</small><strong>{money(totalActual)}</strong></div></div>
    </div>
    <form onSubmit={submit}>
      <section className="content-card selling-card mb-3">
        <div className="card-heading selling-history-heading"><div><h2>Select livestock to sell</h2><p>Choose one animal or select several for a bulk sale.</p></div><div className="selling-history-filters"><div><label htmlFor="selection-group-filter">Filter by group</label><select id="selection-group-filter" className="form-select form-select-sm" value={selectionGroupId} onChange={e => setSelectionGroupId(e.target.value)}><option value="">All groups</option>{groups.map(g => <option key={g.id} value={g.id}>{g.groupNumber} · {g.name}</option>)}</select></div><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => selectAll(sortedAnimals.some(x => !selectedIds.includes(x.id)))} disabled={!sortedAnimals.length}>{sortedAnimals.every(x => selectedIds.includes(x.id)) ? 'Clear visible selection' : 'Select filtered'}</button></div></div>
        {loadingLivestock || loadingPricing || loadingSettings ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success" /> Loading livestock and suggested prices...</div> :
          filteredAnimals.length === 0 ? <div className="empty-state"><strong>{selectionGroupId ? 'No active livestock in this group' : 'No active livestock available'}</strong><span>{selectionGroupId ? 'Choose another group or select All groups.' : 'Only active animals can be sold.'}</span></div> :
          <div className="table-responsive"><table className="table selling-table align-middle mb-0"><thead><tr><th>SELECT</th><th><button type="button" className="selling-sort-button" onClick={() => sortLivestockBy('animal')} aria-label="Sort by ANIMAL">ANIMAL<span aria-hidden="true">{sortIndicator('animal', livestockSort)}</span></button></th><th><button type="button" className="selling-sort-button" onClick={() => sortLivestockBy('type')} aria-label="Sort by TYPE">TYPE<span aria-hidden="true">{sortIndicator('type', livestockSort)}</span></button></th><th className="text-end"><button type="button" className="selling-sort-button" onClick={() => sortLivestockBy('weight')} aria-label="Sort by WEIGHT">WEIGHT<span aria-hidden="true">{sortIndicator('weight', livestockSort)}</span></button></th><th className="text-end"><button type="button" className="selling-sort-button" onClick={() => sortLivestockBy('suggested')} aria-label="Sort by SUGGESTED SELLING PRICE">SUGGESTED SELLING PRICE<span aria-hidden="true">{sortIndicator('suggested', livestockSort)}</span></button></th><th className="text-end"><button type="button" className="selling-sort-button" onClick={() => sortLivestockBy('actual')} aria-label="Sort by ACTUAL SELLING PRICE">ACTUAL SELLING PRICE (₱)<span aria-hidden="true">{sortIndicator('actual', livestockSort)}</span></button></th><th className="text-end"><button type="button" className="selling-sort-button" onClick={() => sortLivestockBy('difference')} aria-label="Sort by DIFFERENCE">DIFFERENCE<span aria-hidden="true">{sortIndicator('difference', livestockSort)}</span></button></th></tr></thead><tbody>{sortedAnimals.map(animal => {
            const pricing = pricingById.get(animal.id);
            const chosen = selectedIds.includes(animal.id);
            const actual = parseAmountInput(actualPrices[animal.id] ?? '');
            const suggested = hasSuggestedPricing ? pricing?.suggestedSellingAmount ?? null : null;
            const diff = actual > 0 && suggested != null ? actual - suggested : null;
            return <tr key={animal.id} className={chosen ? 'selected' : ''}><td><input className="form-check-input" type="checkbox" checked={chosen} onChange={e => toggle(animal.id, e.target.checked)} aria-label={`Select ${animal.name}`} /></td><td><strong>{animal.name}</strong><small className="d-block text-secondary">{animal.tagNumber}</small></td><td>{animal.type}</td><td className="text-end">{animal.currentWeight != null ? `${animal.currentWeight.toLocaleString()} kg` : '—'}</td><td className="text-end selling-suggested">{suggested == null ? <span className="selling-price-unavailable">Set margin in Smart Pricing</span> : <><strong>{money(suggested)}</strong><small className="d-block selling-price-hint">Recommended price</small></>}</td><td className="text-end"><div className="selling-input-wrap"><span>₱</span><input className="form-control form-control-sm selling-price-input ms-auto" inputMode="numeric" pattern="[0-9,]*" placeholder="Enter actual price" value={actualPrices[animal.id] ?? ''} disabled={!chosen} onChange={e => setActualPrices(old => ({ ...old, [animal.id]: formatWholePesoInput(e.target.value) }))} /></div></td><td className={`text-end fw-semibold ${diff == null ? '' : diff >= 0 ? 'text-success' : 'text-danger'}`}>{diff == null ? '—' : money(diff)}</td></tr>;
          })}</tbody></table></div>}
        <div className="selling-legend"><span><i className="bi bi-info-circle" /> Suggested prices are read from Smart Livestock Pricing. Actual prices remain editable per animal.</span></div>
      </section>
      <section className="content-card selling-card mb-3">
        <div className="card-heading"><div><h2>Sale details</h2><p>These details apply to every animal included in this bulk sale.</p></div></div>
        <div className="row g-3"><div className="col-12 col-md-4"><label className="form-label">Sale date *</label><input className="form-control" type="date" required value={saleDate} onChange={e => setSaleDate(e.target.value)} /></div><div className="col-12 col-md-4"><label className="form-label">Buyer name</label><input className="form-control" value={buyerName} onChange={e => setBuyerName(e.target.value)} placeholder="Buyer or customer" /></div><div className="col-12 col-md-4"><label className="form-label">Reference number</label><input className="form-control" value={referenceNumber} onChange={e => setReferenceNumber(e.target.value)} placeholder="Receipt / invoice no." /></div><div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional sale notes..." /></div></div>
        <div className="selling-submit-row"><div><small>Actual total</small><strong>{money(totalActual)}</strong><small className={totalActual - totalSuggested >= 0 ? 'text-success' : 'text-danger'}> {selected.length ? `${money(totalActual - totalSuggested)} vs. suggested total` : 'Select animals to calculate'}</small></div><button type="submit" className="btn btn-success" disabled={!canSubmit || saving}>{saving ? <><span className="spinner-border spinner-border-sm me-2" />Recording sale...</> : <><i className="bi bi-check2-circle me-2" />Record sale{selected.length ? ` · ${selected.length} animal(s)` : ''}</>}</button></div>
      </section>
    </form>
    <section className="content-card selling-card">
      <div className="card-heading selling-history-heading"><div><h2>Recent sales</h2><p>Previously recorded livestock sales, with Philippine local transaction times.</p></div><div className="selling-history-filters"><div><label htmlFor="sales-group-filter">Filter by group</label><select id="sales-group-filter" className="form-select form-select-sm" value={salesGroupId} onChange={e => setSalesGroupId(e.target.value)}><option value="">All groups</option>{groups.map(g => <option key={g.id} value={g.id}>{g.groupNumber} · {g.name}</option>)}</select></div></div></div>
      {saleActionError && <div className="alert alert-danger">{saleActionError}</div>}{loadingSales ? <div className="empty-state">Loading sales history...</div> : sales.length === 0 ? <div className="empty-state">No sales have been recorded yet.</div> : <div className="table-responsive"><table className="table selling-table align-middle mb-0"><thead><tr><th><button type="button" className="selling-sort-button" onClick={() => sortSalesBy('createdAt')} aria-label="Sort by TRANSACTION DATE & TIME (PH)">TRANSACTION DATE & TIME (PH)<span aria-hidden="true">{sortIndicator('createdAt')}</span></button></th><th>ANIMAL</th><th><button type="button" className="selling-sort-button" onClick={() => sortSalesBy('group')} aria-label="Sort by GROUP">GROUP<span aria-hidden="true">{sortIndicator('group')}</span></button></th><th className="text-end"><button type="button" className="selling-sort-button" onClick={() => sortSalesBy('amount')} aria-label="Sort by ACTUAL PRICE">ACTUAL PRICE<span aria-hidden="true">{sortIndicator('amount')}</span></button></th><th><button type="button" className="selling-sort-button" onClick={() => sortSalesBy('buyer')} aria-label="Sort by BUYER">BUYER<span aria-hidden="true">{sortIndicator('buyer')}</span></button></th><th><button type="button" className="selling-sort-button" onClick={() => sortSalesBy('reference')} aria-label="Sort by REFERENCE">REFERENCE<span aria-hidden="true">{sortIndicator('reference')}</span></button></th><th><button type="button" className="selling-sort-button" onClick={() => sortSalesBy('status')} aria-label="Sort by STATUS">STATUS<span aria-hidden="true">{sortIndicator('status')}</span></button></th><th className="text-end">ACTION</th></tr></thead><tbody>{sortedSales.map((sale, i) => <tr key={sale.id ?? i}><td><strong>{new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium' }).format(new Date(sale.createdAt))}</strong><small className="d-block text-secondary">{new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(sale.createdAt))} PHT</small></td><td><strong>{animalById.get(sale.livestockId)?.name ?? sale.livestockId.slice(0, 8)}</strong><small className="d-block text-secondary">{animalById.get(sale.livestockId)?.tagNumber ?? sale.livestockId}</small></td><td>{sale.group ? <><strong>{sale.group.groupNumber}</strong><small className="d-block text-secondary">{sale.group.name}</small></> : '—'}</td><td className="text-end fw-semibold">{money(sale.actualSellingPrice)}</td><td>{sale.partyName || '—'}</td><td>{sale.referenceNumber || '—'}</td><td>{sale.isVoided ? <span className="badge bg-secondary">Not Sold</span> : <span className="badge bg-success">Sold</span>}</td><td className="text-end">{!sale.isVoided && <button type="button" className="btn btn-sm btn-outline-warning" disabled={voidingSale} onClick={() => void markNotSold(sale)} title="Reverse mistaken sale">Mark Not Sold</button>}</td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}
