import { useEffect, useMemo, useState } from 'react';
import {
  useGetLivestockPricingQuery,
  useSaveProductionGroupMarginMutation,
  useSaveProductionGroupPricingOptionsMutation,
  useGetProductionGroupsQuery,
  useGetProductionGroupPricingQuery,
  type AnimalPricingResult,
  type ProductionGroup,
} from './app/services/farmCentralApi';

const money = (value?: number | null) => value == null
  ? '—'
  : new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(value);
const number = (value?: number | null, digits = 2) => value == null ? '—' : value.toLocaleString('en-PH', { maximumFractionDigits: digits });
const date = (value?: string | null) => value ? new Date(value).toLocaleDateString('en-PH') : '—';

export default function LivestockPricingPage() {
  const [marginInput, setMarginInput] = useState('');
  const [saveGroupMargin, { isLoading: isSavingMargin }] = useSaveProductionGroupMarginMutation();
  const [saveGroupPricingOptions] = useSaveProductionGroupPricingOptionsMutation();
  const [selectedGroup, setSelectedGroup] = useState('');
  const [includeGeneralExpenses, setIncludeGeneralExpenses] = useState(false);
  const [includeProductionFeed, setIncludeProductionFeed] = useState(true);
  const [expandedAnimal, setExpandedAnimal] = useState<string | null>(null);
  const margin = marginInput.trim() === '' ? undefined : Number(marginInput);
  const marginValid = margin === undefined || (Number.isInteger(margin) && margin >= 0 && margin < 100);
  const { currentData: data, isLoading, isFetching, error, refetch } = useGetLivestockPricingQuery(
    { includeGeneralExpenses, includeProductionFeed },
    { refetchOnMountOrArgChange: true },
  );
  const { data: groupData, refetch: refetchGroups } = useGetProductionGroupsQuery(undefined, { refetchOnMountOrArgChange: true });
  const groups = useMemo(() => (groupData ?? []).map(item => 'group' in item ? item.group : item) as ProductionGroup[], [groupData]);
  const groupQuery = useGetProductionGroupPricingQuery(
    selectedGroup,
    { skip: !selectedGroup, refetchOnMountOrArgChange: true },
  );
  useEffect(() => {
    if (selectedGroup && groupQuery.data) {
      setMarginInput(groupQuery.data.targetProfitMargin == null ? '' : String(Math.round(groupQuery.data.targetProfitMargin)));
      setIncludeGeneralExpenses(groupQuery.data.includeGeneralLivestockExpenses);
      setIncludeProductionFeed(groupQuery.data.includeProductionFeedCosts);
    }
    else if (!selectedGroup) setMarginInput('');
  }, [selectedGroup, groupQuery.data?.targetProfitMargin, groupQuery.data?.includeGeneralLivestockExpenses, groupQuery.data?.includeProductionFeedCosts]);
  const selectedGroupHasSoldLivestock = Boolean(groupQuery.data?.animals.some(
    animal => animal.status?.toLowerCase() === 'sold',
  ));
  // Lock the margin while a group is loading, then keep historical sold-group pricing read-only.
  const isGroupMarginReadOnly = Boolean(selectedGroup && (groupQuery.isFetching || selectedGroupHasSoldLivestock));
  const rows = selectedGroup ? (groupQuery.data?.animals ?? []) : (data?.items ?? []);
  const rowsLoading = selectedGroup ? groupQuery.isLoading || groupQuery.isFetching : isLoading || isFetching;
  const rowsError = selectedGroup ? groupQuery.error : error;

  return <div className="pricing-page">
    <div className="page-heading">
      <div><div className="eyebrow">LIVESTOCK MANAGEMENT</div><h1>Smart livestock pricing</h1>
        <p>Understand your actual raising cost, break-even price, and target selling price using recorded purchases and consumption.</p></div>
      <button className="btn btn-outline-success" onClick={() => { void refetch(); if (selectedGroup) void groupQuery.refetch(); }} disabled={isFetching || groupQuery.isFetching}><i className={`bi bi-arrow-clockwise me-2 ${isFetching || groupQuery.isFetching ? 'spin' : ''}`} />Refresh calculations</button>
    </div>

    <section className="content-card pricing-controls">
      <div className="pricing-margin-control">
        <label htmlFor="target-margin">Target profit margin (%)</label>
        <input id="target-margin" type="number" min="0" max="99" step="1" inputMode="numeric"
          placeholder="Enter your margin" value={marginInput} disabled={!selectedGroup || groupQuery.isLoading || isSavingMargin} readOnly={isGroupMarginReadOnly && selectedGroupHasSoldLivestock} aria-readonly={isGroupMarginReadOnly && selectedGroupHasSoldLivestock} className={`form-control${isGroupMarginReadOnly && selectedGroupHasSoldLivestock ? ' pricing-margin-readonly' : ''}`} style={isGroupMarginReadOnly && selectedGroupHasSoldLivestock ? { backgroundColor: '#26364a', color: '#f8fafc', borderColor: '#52657b', opacity: 1, cursor: 'default', fontWeight: 600 } : undefined} onChange={e => setMarginInput(e.target.value)} onBlur={() => {
            if (isGroupMarginReadOnly) return;
            const value = marginInput.trim() === '' ? null : Number(marginInput);
            if (value === null || (Number.isInteger(value) && value >= 0 && value < 100))
              if (selectedGroup) void saveGroupMargin({ groupId: selectedGroup, targetProfitMargin: value });
          }} />
        <small>{isGroupMarginReadOnly && selectedGroupHasSoldLivestock ? 'Read-only: this production group contains sold livestock. Its pricing is retained for viewing and the target margin cannot be changed.' : isGroupMarginReadOnly ? 'Loading selected group pricing… margin editing is temporarily disabled.' : !selectedGroup ? 'Select a production group to view or configure its margin.' : groupQuery.isLoading ? 'Loading this production group’s saved margin…' : isSavingMargin ? 'Saving production group margin…' : 'Saved for this production group only. Other groups keep their own margins. Leave blank for break-even prices only.'}</small>
      </div>
      {!marginValid && <div className="alert alert-danger mb-0">Enter a whole-number margin from 0% to 99%.</div>}
      <div className="pricing-cost-options" aria-label="Additional costs included in pricing">
        <label className="pricing-cost-option">
          <input type="checkbox" checked={includeGeneralExpenses} onChange={e => { const checked = e.target.checked; setIncludeGeneralExpenses(checked); if (selectedGroup) void saveGroupPricingOptions({ groupId: selectedGroup, includeGeneralLivestockExpenses: checked, includeProductionFeedCosts: includeProductionFeed }); }} />
          <span><strong>Include general livestock expenses</strong><small>Includes assigned amounts plus the unallocated balance shared equally across active animals of the same type.</small></span>
        </label>
        <label className="pricing-cost-option">
          <input type="checkbox" checked={includeProductionFeed} onChange={e => { const checked = e.target.checked; setIncludeProductionFeed(checked); if (selectedGroup) void saveGroupPricingOptions({ groupId: selectedGroup, includeGeneralLivestockExpenses: includeGeneralExpenses, includeProductionFeedCosts: checked }); }} />
          <span><strong>Include production feed costs</strong><small>Actual consumed feed valued from FIFO purchase lots. Unconsumed stock is excluded.</small></span>
        </label>
      </div>
      <div className="pricing-group-select pricing-group-select-inline"><label htmlFor="pricing-group">Production group</label><div className="d-flex gap-2 align-items-end"><select id="pricing-group" className="form-select" value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)}><option value="">Select a production group</option>{groups.map(group => <option key={group.id} value={group.id}>{group.groupNumber} · {group.name}</option>)}</select><button type="button" className="btn btn-outline-secondary text-nowrap" disabled={!selectedGroup || groupQuery.isFetching} onClick={() => { void refetchGroups(); void groupQuery.refetch(); }}><i className="bi bi-arrow-clockwise me-1" />Refresh group</button></div></div>
      <div className="pricing-method-note"><i className="bi bi-info-circle" /><span>General expenses include existing animal allocations and an equal share of any unallocated balance across active animals of the same type. Production feed uses actual consumed quantities valued from FIFO purchase lots; unused stock is excluded.</span></div>
    </section>

    <div className="pricing-kpi-context">{selectedGroup ? <><i className="bi bi-people-fill" /> Showing selected production group: <strong>{groups.find(group => group.id === selectedGroup)?.name ?? 'Loading group…'}</strong></> : <><i className="bi bi-house" /> Showing all active farm livestock</>}</div>
    <div className="row g-3 pricing-kpis">
      <Kpi label="Animals evaluated" value={groupQuery.isFetching || (!selectedGroup && isFetching) ? 'Updating…' : selectedGroup ? String(groupQuery.data?.memberCount ?? (groupQuery.isLoading ? '—' : '0')) : data?.totalAnimals.toLocaleString() ?? (isLoading ? '—' : '0')} icon="bi-clipboard2-pulse" />
      <Kpi label="Total raising cost" value={groupQuery.isFetching || (!selectedGroup && isFetching) ? 'Updating…' : money(selectedGroup ? groupQuery.data?.totalRaisingCost : data?.totalRaisingCost)} icon="bi-wallet2" />
      <Kpi label="Estimated market value" value={groupQuery.isFetching || (!selectedGroup && isFetching) ? 'Updating…' : money(selectedGroup ? groupQuery.data?.totalEstimatedMarketValue : data?.totalEstimatedMarketValue)} icon="bi-graph-up-arrow" />
      <Kpi label="Suggested selling amount" value={groupQuery.isFetching || (!selectedGroup && isFetching) ? 'Updating…' : (!selectedGroup || groupQuery.data?.targetProfitMargin == null) ? 'Set a group margin' : money(groupQuery.data?.suggestedSellingAmount)} icon="bi-tag" />
      <Kpi label="Expected profit" value={groupQuery.isFetching || (!selectedGroup && isFetching) ? 'Updating…' : (!selectedGroup || groupQuery.data?.targetProfitMargin == null) ? 'Set a group margin' : money(groupQuery.data?.expectedProfit)} icon="bi-cash-coin" />
    </div>

    <section className="content-card pricing-table-card">
      <div className="card-heading"><div><h2>Individual livestock</h2><p>{selectedGroup ? 'Individual cost breakdown for animals in the selected production group, including sold members.' : 'Actual cost breakdown by animal across the farm.'}</p></div><span className="pricing-count">{rows.length} animals</span></div>
      {rowsError && <div className="alert alert-warning m-3">Could not load {selectedGroup ? 'selected production group' : 'livestock'} pricing data. Refresh calculations and try again.</div>}
      {rowsLoading && rows.length === 0 ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success" /> Loading pricing calculations...</div> :
        rows.length === 0 ? <div className="empty-state"><div className="empty-icon"><i className="bi bi-calculator" /></div><strong>{selectedGroup ? 'No livestock found in this production group' : 'No active livestock to evaluate'}</strong><span>{selectedGroup ? 'This group has no members available for pricing.' : 'Register livestock and record their purchase, consumption, and expense details.'}</span></div> :
        <div className="table-responsive"><table className="table pricing-table align-middle mb-0">
          <thead><tr><th>ANIMAL</th><th>TYPE</th><th className="text-end">WEIGHT</th><th className="text-end">ACQUISITION COST</th><th className="text-end">FEED COST</th><th className="text-end">TOTAL COST</th><th className="text-end">MARKET VALUE</th><th className="text-end">BREAK-EVEN / KG</th><th className="text-end">SUGGESTED / KG</th><th className="text-end">SUGGESTED SELLING AMOUNT</th><th>DETAILS</th></tr></thead>
          <tbody>{rows.map(animal => <AnimalRows key={animal.livestockId} animal={animal} isFetching={rowsLoading} expanded={expandedAnimal === animal.livestockId} onToggle={() => setExpandedAnimal(expandedAnimal === animal.livestockId ? null : animal.livestockId)} />)}</tbody>
        </table></div>}
    </section>

    <section className="content-card pricing-group-card">
      <div className="card-heading"><div><h2>Production group pricing</h2><p>Combined costs and selling targets for a group</p></div></div>
      {selectedGroup && groupQuery.isFetching ? <div className="empty-state"><span className="spinner-border spinner-border-sm text-success me-2" />Updating production group totals and suggested selling amounts...</div> : selectedGroup && groupQuery.isLoading ? <div className="empty-state">Calculating group costs...</div> :
        groupQuery.data ? <div className="pricing-group-summary">
          <div className="row g-3">
            <GroupMetric label="Members" value={String(groupQuery.data.memberCount)} />
            <GroupMetric label="Total weight" value={`${number(groupQuery.data.totalWeightKg)} kg`} />
            <GroupMetric label="Total raising cost" value={money(groupQuery.data.totalRaisingCost)} />
            <GroupMetric label="Acquisition cost" value={money(groupQuery.data.acquisitionCost)} />
            <GroupMetric label="Feed cost" value={money(groupQuery.data.feedCost)} />
            <GroupMetric label="Break-even / kg" value={money(groupQuery.data.breakEvenPricePerKg)} />
            <GroupMetric label="Suggested / kg" value={money(groupQuery.data.suggestedPricePerKg)} />
            <GroupMetric label="Suggested selling amount" value={money(groupQuery.data.suggestedSellingAmount)} />
            <GroupMetric label="Expected profit" value={money(groupQuery.data.expectedProfit)} />
          </div>
          <div className="pricing-group-members"><div className="d-flex justify-content-between align-items-center"><strong>Members included in calculation ({groupQuery.data.animals.length})</strong><small className="text-secondary">Per-animal pricing</small></div><div className="pricing-group-member-row pricing-group-member-header"><span>Animal</span><span>Raising cost</span><span>Suggested selling amount</span></div>{groupQuery.data.animals.length ? groupQuery.data.animals.map(animal => <div className="pricing-group-member-row" key={animal.livestockId}><span className="pricing-member-identity">{animal.tagNumber} · {animal.name}<small className={"pricing-member-status " + (animal.status?.toLowerCase() === "sold" ? "sold" : "active")}>{animal.status ?? "Active"}</small></span><span>{money(animal.totalRaisingCost)}</span><strong className="pricing-suggested">{money(animal.suggestedSellingAmount)}</strong></div>) : <div className="text-secondary py-2">No active members are currently assigned to this group.</div>}</div>
        </div> : selectedGroup ? <div className="empty-state">{groupQuery.error ? 'Unable to calculate this group. Check that the group has active livestock members.' : 'Select a group to see its pricing.'}</div> : <div className="pricing-group-empty">Choose a group to see its combined cost, break-even, and suggested selling price.</div>}
    </section>
  </div>;
}

function AnimalRows({ animal, isFetching, expanded, onToggle }: { animal: AnimalPricingResult; isFetching: boolean; expanded: boolean; onToggle: () => void }) {
  return <>
    <tr>
      <td><div className="pricing-animal-name"><strong>{animal.name}</strong><small>{animal.tagNumber}{animal.breed ? ` · ${animal.breed}` : ''}</small></div></td>
      <td>{animal.type}</td>
      <td className="text-end">{number(animal.currentWeightKg)} kg</td>
      <td className="text-end">{isFetching ? <span className="pricing-updating">Updating…</span> : money(animal.acquisitionCost)}</td>
      <td className="text-end">{isFetching ? <span className="pricing-updating">Updating…</span> : money(animal.feedCost)}</td>
      <td className="text-end fw-semibold">{isFetching ? <span className="pricing-updating">Updating…</span> : money(animal.totalRaisingCost)}</td>
      <td className="text-end">{isFetching ? <span className="pricing-updating">Updating…</span> : money(animal.estimatedMarketValue)}</td>
      <td className="text-end">{isFetching ? <span className="pricing-updating">Updating…</span> : money(animal.breakEvenPricePerKg)}</td>
      <td className="text-end pricing-suggested">{isFetching ? <span className="pricing-updating">Updating…</span> : money(animal.suggestedPricePerKg)}</td>
      <td className="text-end pricing-suggested">{isFetching ? <span className="pricing-updating">Updating…</span> : money(animal.suggestedSellingAmount)}</td>
      <td><button className="btn btn-sm btn-outline-secondary pricing-detail-button" onClick={onToggle} aria-expanded={expanded}><i className={`bi bi-chevron-${expanded ? 'up' : 'down'} me-1`} />{expanded ? 'Hide' : 'View'}</button></td>
    </tr>
    {expanded && <tr className="pricing-breakdown-row"><td colSpan={11}>
      <div className="pricing-breakdown">
        <div className="pricing-breakdown-heading"><div><strong>Cost breakdown · {animal.name}</strong><small>Each line is linked to its source record in FarmCentral.</small></div><span className={animal.dataComplete ? 'pricing-data-complete' : 'pricing-data-incomplete'}>{animal.dataComplete ? 'Data available' : 'Incomplete data'}</span></div>
        <div className="table-responsive"><table className="table table-sm mb-0"><thead><tr><th>COST TYPE</th><th>SOURCE</th><th>DATE</th><th className="text-end">QTY (KG)</th><th className="text-end">UNIT COST</th><th className="text-end">AMOUNT</th><th>RECORD ID</th></tr></thead><tbody>
          {animal.costBreakdown.map(line => <tr key={line.sourceId}><td>{line.category}</td><td>{line.sourceType}</td><td>{date(line.date)}</td><td className="text-end">{number(line.quantityKg, 3)}</td><td className="text-end">{money(line.unitCostPerKg)}</td><td className="text-end fw-semibold">{money(line.amount)}</td><td><code>{line.sourceId.slice(0, 8)}</code></td></tr>)}
          {!animal.costBreakdown.length && <tr><td colSpan={7} className="text-center text-secondary py-3">No cost records found for this animal.</td></tr>}
        </tbody></table></div>
        <div className="pricing-breakdown-total"><span>Other expenses: {money(animal.otherExpenses)}</span><strong>Total raising cost: {money(animal.totalRaisingCost)}</strong></div>
      </div>
    </td></tr>}
  </>;
}

function Kpi({ label, value, icon }: { label: string; value: string; icon: string }) {
  return <div className="col-12 col-sm-6 col-xl-3"><div className="stat-card pricing-stat-card"><div className="d-flex justify-content-between align-items-start"><span className="stat-label">{label}</span><span className="stat-icon green"><i className={`bi ${icon}`} /></span></div><div className="stat-value">{value}</div><div className="stat-foot">Based on recorded farm data</div></div></div>;
}
function GroupMetric({ label, value }: { label: string; value: string }) {
  return <div className="col-6 col-md-4 col-xl"><div className="pricing-group-metric"><small>{label}</small><strong>{value}</strong></div></div>;
}
