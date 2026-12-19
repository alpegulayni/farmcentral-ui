import { useMemo, useState } from 'react';
import { useGetLivestockProfitabilityQuery, useGetProductionGroupsQuery } from './app/services/farmCentralApi';
import type { ProductionGroup } from './app/services/farmCentralApi';

const money = (value?: number | null) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(value ?? 0);

export default function LivestockProfitabilityPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [groupId, setGroupId] = useState('');
  const [livestockType, setLivestockType] = useState('');
  const [expanded, setExpanded] = useState<string[]>([]);
  const params = useMemo(() => ({ from: from || undefined, to: to || undefined, groupId: groupId || undefined, livestockType: livestockType || undefined }), [from, to, groupId, livestockType]);
  const { data, isLoading, isFetching, isError, refetch } = useGetLivestockProfitabilityQuery(params);
  const { data: groupsData = [] } = useGetProductionGroupsQuery();
  const groups: ProductionGroup[] = groupsData.map(x => 'group' in x ? x.group : x);
  const rows = data?.sales ?? [];
  const toggle = (id: string) => setExpanded(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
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
  </div>;
}
