import { useMemo, useState } from 'react';
import { useGetFarmLivestockPricingSettingsQuery, useGetLivestockPricingQuery, useGetLivestockSalesQuery, useGetLivestockQuery, useGetProductionGroupsQuery, useSellLivestockMutation, useVoidLivestockSaleMutation } from './app/services/farmCentralApi';
import { formatAmountInput, parseAmountInput } from './utils/amountFormatting';

const money = (value?: number | null) => value == null ? '—' : new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(value);
const today = () => new Date().toISOString().slice(0, 10);

export default function LivestockSellingPage() {
  const { data: livestockData, isLoading: loadingLivestock, refetch } = useGetLivestockQuery({ page: 1, pageSize: 500 });
  const { data: pricingSettings, isLoading: loadingSettings } = useGetFarmLivestockPricingSettingsQuery();
  const pricingMargin = pricingSettings?.targetProfitMargin ?? undefined;
  const { data: pricingData, isLoading: loadingPricing, isError: pricingError, refetch: refetchPricing } = useGetLivestockPricingQuery(pricingMargin);
  const [salesGroupId, setSalesGroupId] = useState('');
  const [salesSort, setSalesSort] = useState('newest');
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
  const sortedSales = [...sales].sort((a,b) => {
    if (salesSort === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (salesSort === 'highest') return (b.actualSellingPrice ?? 0) - (a.actualSellingPrice ?? 0);
    if (salesSort === 'lowest') return (a.actualSellingPrice ?? 0) - (b.actualSellingPrice ?? 0);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  const selected = animals.filter(x => selectedIds.includes(x.id));
  const totalActual = selected.reduce((sum, x) => sum + parseAmountInput(actualPrices[x.id] ?? ''), 0);
  const totalSuggested = selected.reduce((sum, x) => sum + (pricingById.get(x.id)?.suggestedSellingAmount ?? 0), 0);
  const canSubmit = selected.length > 0 && selected.every(x => parseAmountInput(actualPrices[x.id] ?? '') > 0) && !!saleDate;

  const toggle = (id: string, checked: boolean) => {
    setSelectedIds(old => checked ? [...old, id] : old.filter(x => x !== id));
    if (checked) {
      const suggestion = pricingById.get(id)?.suggestedSellingAmount;
      setActualPrices(old => ({ ...old, [id]: old[id] ?? (suggestion != null ? formatAmountInput(String(suggestion)) : '') }));
    }
  };
  const selectAll = (checked: boolean) => {
    setSelectedIds(checked ? animals.map(x => x.id) : []);
    if (checked) setActualPrices(old => {
      const next = { ...old };
      animals.forEach(x => { const suggestion = pricingById.get(x.id)?.suggestedSellingAmount; if (next[x.id] == null && suggestion != null) next[x.id] = formatAmountInput(String(suggestion)); });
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
        <div className="card-heading"><div><h2>Select livestock to sell</h2><p>Choose one animal or select several for a bulk sale.</p></div><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => selectAll(selectedIds.length !== animals.length)} disabled={!animals.length}>{selectedIds.length === animals.length ? 'Clear selection' : 'Select all'}</button></div>
        {loadingLivestock || loadingPricing || loadingSettings ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success" /> Loading livestock and suggested prices...</div> :
          animals.length === 0 ? <div className="empty-state"><strong>No active livestock available</strong><span>Only active animals can be sold.</span></div> :
          <div className="table-responsive"><table className="table selling-table align-middle mb-0"><thead><tr><th>SELECT</th><th>ANIMAL</th><th>TYPE</th><th className="text-end">WEIGHT</th><th className="text-end">SUGGESTED SELLING PRICE</th><th className="text-end">ACTUAL SELLING PRICE (₱)</th><th className="text-end">DIFFERENCE</th></tr></thead><tbody>{animals.map(animal => {
            const pricing = pricingById.get(animal.id);
            const chosen = selectedIds.includes(animal.id);
            const actual = parseAmountInput(actualPrices[animal.id] ?? '');
            const suggested = hasSuggestedPricing ? pricing?.suggestedSellingAmount ?? null : null;
            const diff = actual > 0 && suggested != null ? actual - suggested : null;
            return <tr key={animal.id} className={chosen ? 'selected' : ''}><td><input className="form-check-input" type="checkbox" checked={chosen} onChange={e => toggle(animal.id, e.target.checked)} aria-label={`Select ${animal.name}`} /></td><td><strong>{animal.name}</strong><small className="d-block text-secondary">{animal.tagNumber}</small></td><td>{animal.type}</td><td className="text-end">{animal.currentWeight != null ? `${animal.currentWeight.toLocaleString()} kg` : '—'}</td><td className="text-end selling-suggested">{suggested == null ? <span className="selling-price-unavailable">Set margin in Smart Pricing</span> : <><strong>{money(suggested)}</strong><small className="d-block selling-price-hint">Recommended price</small></>}</td><td className="text-end"><div className="selling-input-wrap"><span>₱</span><input className="form-control form-control-sm selling-price-input ms-auto" inputMode="decimal" placeholder="Enter actual price" value={actualPrices[animal.id] ?? ''} disabled={!chosen} onChange={e => setActualPrices(old => ({ ...old, [animal.id]: formatAmountInput(e.target.value) }))} /></div></td><td className={`text-end fw-semibold ${diff == null ? '' : diff >= 0 ? 'text-success' : 'text-danger'}`}>{diff == null ? '—' : money(diff)}</td></tr>;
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
      <div className="card-heading selling-history-heading"><div><h2>Recent sales</h2><p>Previously recorded livestock sales, with Philippine local transaction times.</p></div><div className="selling-history-filters"><div><label htmlFor="sales-group-filter">Group</label><select id="sales-group-filter" className="form-select form-select-sm" value={salesGroupId} onChange={e => setSalesGroupId(e.target.value)}><option value="">All groups</option>{groups.map(g => <option key={g.id} value={g.id}>{g.groupNumber} · {g.name}</option>)}</select></div><div><label htmlFor="sales-sort">Sort by</label><select id="sales-sort" className="form-select form-select-sm" value={salesSort} onChange={e => setSalesSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="highest">Highest amount</option><option value="lowest">Lowest amount</option></select></div></div></div>
      {saleActionError && <div className="alert alert-danger">{saleActionError}</div>}{loadingSales ? <div className="empty-state">Loading sales history...</div> : sales.length === 0 ? <div className="empty-state">No sales have been recorded yet.</div> : <div className="table-responsive"><table className="table selling-table align-middle mb-0"><thead><tr><th>TRANSACTION DATE & TIME (PH)</th><th>ANIMAL</th><th>GROUP</th><th className="text-end">ACTUAL PRICE</th><th>BUYER</th><th>REFERENCE</th><th>STATUS</th><th className="text-end">ACTION</th></tr></thead><tbody>{sortedSales.map((sale, i) => <tr key={sale.id ?? i}><td><strong>{new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium' }).format(new Date(sale.createdAt))}</strong><small className="d-block text-secondary">{new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(sale.createdAt))} PHT</small></td><td><strong>{animalById.get(sale.livestockId)?.name ?? sale.livestockId.slice(0, 8)}</strong><small className="d-block text-secondary">{animalById.get(sale.livestockId)?.tagNumber ?? sale.livestockId}</small></td><td>{sale.group ? <><strong>{sale.group.groupNumber}</strong><small className="d-block text-secondary">{sale.group.name}</small></> : '—'}</td><td className="text-end fw-semibold">{money(sale.actualSellingPrice)}</td><td>{sale.partyName || '—'}</td><td>{sale.referenceNumber || '—'}</td><td>{sale.isVoided ? <span className="badge bg-secondary">Not Sold</span> : <span className="badge bg-success">Sold</span>}</td><td className="text-end">{!sale.isVoided && <button type="button" className="btn btn-sm btn-outline-warning" disabled={voidingSale} onClick={() => void markNotSold(sale)} title="Reverse mistaken sale">Mark Not Sold</button>}</td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}
