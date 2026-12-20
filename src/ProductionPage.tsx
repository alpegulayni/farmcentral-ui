import { Fragment, useMemo, useState, type FormEvent } from 'react';
import {
  useAddGroupMemberMutation, useAddBatchMembersMutation, useRemoveBatchMemberMutation, useGetBatchMembersQuery, useRecordFeedConsumptionMutation, useCreateFeedProductMutation,
  useDeleteProductionBatchMutation, useDeleteProductionGroupMutation, useRemoveGroupMemberMutation, useUpdateProductionBatchMutation,
  useGetGroupMembersQuery, type ProductionGroupMember,
  useCreateFeedPurchaseMutation, useCreateFeedSupplierMutation, useCreateProductionBatchMutation,
  useCreateProductionGroupMutation, useGetFeedConsumptionQuery, useGetFeedProductsQuery,
  useGetFeedPurchasesQuery, useGetFeedStockQuery, useGetFeedSuppliersQuery, useRemoveFeedPurchaseMutation,
  useGetLivestockQuery, useGetProductionBatchesQuery, useGetProductionGroupsQuery,
  type ProductionPurpose, type ProductionBatch, type FeedPurchase, type FeedConsumption
} from './app/services/farmCentralApi';

type Tab = 'groups'|'inventory'|'purchases'|'consumption';
const today = () => new Date().toISOString().slice(0,10);
const purposes: ProductionPurpose[] = ['Growing','Fattening','Breeding','Gestating','Farrowing','Lactating','Weaning','Finishing','Other'];
const money = (value:number) => new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',maximumFractionDigits:2}).format(value);

export default function ProductionPage() {
  const [tab,setTab] = useState<Tab>('groups');
  const [productionView,setProductionView] = useState<'batches'|'groups'>('batches');
  const [stockInStatusFilter,setStockInStatusFilter] = useState('Active');
  const [groupStatusFilter,setGroupStatusFilter] = useState('Active');
  const [expandedGroupId,setExpandedGroupId] = useState<string | null>(null);
  const [message,setMessage] = useState('');
  const [confirmAction,setConfirmAction] = useState<{title:string;message:string;confirmLabel:string;execute:()=>Promise<void>} | null>(null);
  const [confirming,setConfirming] = useState(false);
  const [editingBatch,setEditingBatch] = useState<ProductionBatch | null>(null);
  const [editBatchName,setEditBatchName] = useState('');
  const [editBatchType,setEditBatchType] = useState('');
  const [editBatchDate,setEditBatchDate] = useState('');
  const [editBatchNotes,setEditBatchNotes] = useState('');
  const [batchName,setBatchName] = useState('');
  const [livestockType,setLivestockType] = useState('Cattle');
  const [batchDate,setBatchDate] = useState(today());
  const [selectedBatchId,setSelectedBatchId] = useState('');
  const [selectedBatchLivestockIds,setSelectedBatchLivestockIds] = useState<string[]>([]);
  const [groupBatch,setGroupBatch] = useState('');
  const [groupName,setGroupName] = useState('');
  const [purpose,setPurpose] = useState<ProductionPurpose>('Fattening');
  const [groupDate,setGroupDate] = useState(today());
  const [productName,setProductName] = useState('');
  const [productBrand,setProductBrand] = useState('');
  const [productUnit,setProductUnit] = useState('50');
  const [supplierName,setSupplierName] = useState('');
  const [supplierPhone,setSupplierPhone] = useState('');
  const [purchaseProduct,setPurchaseProduct] = useState('');
  const [purchaseSupplier,setPurchaseSupplier] = useState('');
  const [purchaseDate,setPurchaseDate] = useState(today());
  const [packageCount,setPackageCount] = useState('1');
  const [unitWeight,setUnitWeight] = useState('50');
  const [price,setPrice] = useState('0');
  const [delivery,setDelivery] = useState('0');
  const [purchaseGroup,setPurchaseGroup] = useState('');
  const [consumePurchase,setConsumePurchase] = useState('');
  const [consumeGroup,setConsumeGroup] = useState('');
  const [consumeQty,setConsumeQty] = useState('');
  const [consumeDate,setConsumeDate] = useState(today());
  const [purchaseHistoryGroupFilter,setPurchaseHistoryGroupFilter] = useState('All');
  const [consumptionHistoryGroupFilter,setConsumptionHistoryGroupFilter] = useState('All');

  const batches = useGetProductionBatchesQuery();
  const groups = useGetProductionGroupsQuery();
  // Support both the legacy wrapped response and the current flat API response.
  const productionGroups = useMemo(() => (groups.data ?? []).flatMap((item) => {
    const group = 'group' in item ? item.group : item;
    if (!group) return [];
    const purposeLabels: Record<number, ProductionPurpose> = {
      1: 'Growing', 2: 'Fattening', 3: 'Breeding', 4: 'Gestating',
      5: 'Farrowing', 6: 'Lactating', 7: 'Weaning', 8: 'Finishing', 99: 'Other'
    };
    const statusLabels: Record<number, string> = {
      1: 'Active', 2: 'Paused', 3: 'Completed', 4: 'Archived'
    };
    const purpose = typeof group.purpose === 'number'
      ? purposeLabels[group.purpose] ?? String(group.purpose)
      : group.purpose ?? 'Other';
    const status = typeof group.status === 'number'
      ? statusLabels[group.status] ?? String(group.status)
      : group.status ?? 'Active';
    const parentBatch = (batches.data ?? []).find((batch: ProductionBatch) => batch.id === group.batchId);
    return [{
      ...group,
      purpose,
      status,
      batchNumber: group.batchNumber ?? parentBatch?.batchNumber ?? parentBatch?.name ?? '—',
      memberCount: 'activeAnimals' in item ? item.activeAnimals : group.memberCount ?? 0
    }];
  }), [groups.data, batches.data]);
  const visibleBatches = (batches.data ?? []).filter(x => stockInStatusFilter === 'All' || x.status === stockInStatusFilter);
  const visibleProductionGroups = productionGroups.filter(x => groupStatusFilter === 'All' || x.status === groupStatusFilter);
  const livestock = useGetLivestockQuery({page:1,pageSize:100,status:'Active'});
  const selectedBatch = (batches.data ?? []).find(x => x.id === selectedBatchId);
  const batchMembers = useGetBatchMembersQuery(selectedBatchId, { skip: !selectedBatchId });
  const products = useGetFeedProductsQuery();
  const suppliers = useGetFeedSuppliersQuery();
  const purchases = useGetFeedPurchasesQuery();
  const stock = useGetFeedStockQuery();
  const consumption = useGetFeedConsumptionQuery();
  const [createBatch,{isLoading:createBatchLoading}] = useCreateProductionBatchMutation();
  const [createGroup,{isLoading:createGroupLoading}] = useCreateProductionGroupMutation();
  const [addBatchMembers,{isLoading:addBatchMembersLoading}] = useAddBatchMembersMutation();
  const [removeBatchMember] = useRemoveBatchMemberMutation();
  const [deleteBatch] = useDeleteProductionBatchMutation();
  const [updateBatch,{isLoading:updateBatchLoading}] = useUpdateProductionBatchMutation();
  const [deleteGroup] = useDeleteProductionGroupMutation();
  const [removeGroupMember] = useRemoveGroupMemberMutation();
  const [createProduct,{isLoading:createProductLoading}] = useCreateFeedProductMutation();
  const [createSupplier,{isLoading:createSupplierLoading}] = useCreateFeedSupplierMutation();
  const [createPurchase,{isLoading:createPurchaseLoading}] = useCreateFeedPurchaseMutation();
  const [removePurchase,{isLoading:removePurchaseLoading}] = useRemoveFeedPurchaseMutation();
  const [createConsumption,{isLoading:createConsumptionLoading}] = useRecordFeedConsumptionMutation();

  const selectedPurchase = useMemo(()=>purchases.data?.find(x=>x.id===consumePurchase),[purchases.data,consumePurchase]);
  const purchaseById = useMemo(() => new Map<string, FeedPurchase>(
    (purchases.data ?? []).map((purchase): [string, FeedPurchase] => [purchase.id, purchase])
  ), [purchases.data]);
  const consumptionCost = (record: FeedConsumption): number => {
    const lot = purchaseById.get(record.feedPurchaseId);
    if (!lot || lot.quantityPurchasedKg <= 0) return 0;
    return record.quantityKg * lot.totalCost / lot.quantityPurchasedKg;
  };
  const totalConsumptionCost = (consumption.data ?? []).reduce(
    (sum, record) => sum + consumptionCost(record as FeedConsumption), 0
  );
  const filteredPurchases = useMemo(() => (purchases.data ?? []).filter(purchase =>
    purchaseHistoryGroupFilter === 'All' || (purchase.productionGroupId ?? '') === purchaseHistoryGroupFilter
  ), [purchases.data, purchaseHistoryGroupFilter]);
  const filteredConsumption = useMemo(() => (consumption.data ?? []).filter(record =>
    consumptionHistoryGroupFilter === 'All' || record.productionGroupId === consumptionHistoryGroupFilter
  ), [consumption.data, consumptionHistoryGroupFilter]);
  const filteredPurchaseSummary = useMemo(() => filteredPurchases.reduce((summary, purchase) => ({
    totalCost: summary.totalCost + purchase.totalCost,
    quantityPurchasedKg: summary.quantityPurchasedKg + purchase.quantityPurchasedKg,
    remainingKg: summary.remainingKg + purchase.remainingKg
  }), { totalCost: 0, quantityPurchasedKg: 0, remainingKg: 0 }), [filteredPurchases]);
  const filteredConsumptionCost = filteredConsumption.reduce((sum, record) => sum + consumptionCost(record), 0);
  const purchaseTotal = Math.max(0,Number(packageCount||0)*Number(price||0)+Number(delivery||0));
  const run = async (action:()=>Promise<unknown>,success:string): Promise<boolean> => {
    setMessage('');
    try { await action(); setMessage(success); return true; }
    catch(error) { const e=error as {data?:string|{title?:string;detail?:string}}; const d=e.data; setMessage(typeof d==='string'?d:(d?.detail||d?.title||'The request failed. Please check the fields and try again.')); return false; }
  };
  const askToConfirm = (title:string,message:string,confirmLabel:string,execute:()=>Promise<void>) => setConfirmAction({title,message,confirmLabel,execute});
  const confirmRemoval = async () => {
    if (!confirmAction || confirming) return;
    setConfirming(true);
    try { await confirmAction.execute(); setConfirmAction(null); }
    finally { setConfirming(false); }
  };
  const submit = (handler:(event:FormEvent<HTMLFormElement>)=>void) => (event:FormEvent<HTMLFormElement>) => { event.preventDefault(); handler(event); };

  return <div className="production-page">
    <div className="page-heading"><div><div className="eyebrow">FARM OPERATIONS</div><h1>Production & feed</h1><p>Organize livestock batches, production groups, feed purchases, and daily consumption.</p></div></div>
    {message && <div className="alert alert-info py-2" role="status">{message}</div>}
    {editingBatch && <div className="modal d-block production-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="edit-stockin-title">
      <div className="modal-dialog modal-dialog-centered"><form className="modal-content" onSubmit={async e=>{e.preventDefault();const ok=await run(()=>updateBatch({id:editingBatch.id,body:{name:editBatchName.trim(),livestockType:editBatchType,startDate:editBatchDate,notes:editBatchNotes.trim()||null}}).unwrap(),'Stock-in updated.');if(ok)setEditingBatch(null);}}>
        <div className="modal-header"><div><h5 className="modal-title" id="edit-stockin-title">Edit livestock stock-in</h5><small className="text-secondary">{editingBatch.batchNumber}</small></div><button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={()=>setEditingBatch(null)} disabled={updateBatchLoading}/></div>
        <div className="modal-body d-grid gap-3">
          <label>Stock-in name<input className="form-control" required maxLength={120} value={editBatchName} onChange={e=>setEditBatchName(e.target.value)}/></label>
          <label>Livestock type<select className="form-select" value={editBatchType} onChange={e=>setEditBatchType(e.target.value)}>{['Cattle','Goat','Pig','Poultry','Fish','Sheep','Horse','Other'].map(v=><option key={v}>{v}</option>)}</select></label>
          <label>Start date<input type="date" className="form-control" required value={editBatchDate} onChange={e=>setEditBatchDate(e.target.value)}/></label>
          <label>Notes<textarea className="form-control" rows={2} value={editBatchNotes} onChange={e=>setEditBatchNotes(e.target.value)}/></label>
        </div>
        <div className="modal-footer"><button type="button" className="btn btn-outline-light" onClick={()=>setEditingBatch(null)} disabled={updateBatchLoading}>Cancel</button><button type="submit" className="btn btn-success" disabled={updateBatchLoading||!editBatchName.trim()||!editBatchDate}>{updateBatchLoading?'Saving…':'Save changes'}</button></div>
      </form></div>
    </div>}
    {editingBatch && <div className="modal-backdrop show production-confirm-backdrop" onClick={()=>!updateBatchLoading&&setEditingBatch(null)}/>}

    {confirmAction && <div className="modal d-block production-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="production-confirm-title" aria-describedby="production-confirm-description">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <div className="d-flex align-items-center gap-3"><span className="production-confirm-icon"><i className="bi bi-exclamation-triangle" aria-hidden="true"/></span><div><h5 className="modal-title" id="production-confirm-title">{confirmAction.title}</h5><small>Confirm this action</small></div></div>
            <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={()=>setConfirmAction(null)} disabled={confirming}/>
          </div>
          <div className="modal-body"><p id="production-confirm-description">{confirmAction.message}</p><div className="production-confirm-note"><i className="bi bi-info-circle" aria-hidden="true"/> Please review the details before confirming. Related records and inventory safeguards will be respected.</div></div>
          <div className="modal-footer"><button type="button" className="btn btn-outline-light" onClick={()=>setConfirmAction(null)} disabled={confirming}>Cancel</button><button type="button" className="btn btn-danger" onClick={()=>void confirmRemoval()} disabled={confirming}><i className="bi bi-trash3 me-2" aria-hidden="true"/>{confirming?'Processing…':confirmAction.confirmLabel}</button></div>
        </div>
      </div>
    </div>}
    {confirmAction && <div className="modal-backdrop show production-confirm-backdrop" onClick={()=>!confirming&&setConfirmAction(null)}/>}

    <div className="row g-3 mb-3">
      <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">Production batches</span><div className="stat-value">{batches.data?.length ?? '—'}</div><div className="stat-foot">Original batch records</div></div></div>
      <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">Active groups</span><div className="stat-value">{productionGroups.filter(x=>x.status==='Active').length ?? '—'}</div><div className="stat-foot">Current production groups</div></div></div>
      <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">Feed stock</span><div className="stat-value">{stock.data?.reduce((sum,x)=>sum+x.quantityOnHandKg,0).toLocaleString(undefined,{maximumFractionDigits:2}) ?? '—'} <small>kg</small></div><div className="stat-foot">Available inventory</div></div></div>
      <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">Feed purchases</span><div className="stat-value">{purchases.data?.length ?? '—'}</div><div className="stat-foot">Purchase lots recorded</div></div></div>
    </div>
    <div className="production-tabs" role="tablist">
      {([{id:'groups',label:'Production groups',icon:'bi-diagram-3'},{id:'inventory',label:'Feed inventory',icon:'bi-box-seam'},{id:'purchases',label:'Purchases',icon:'bi-receipt'},{id:'consumption',label:'Consumption',icon:'bi-basket2'}] as const).map(x=><button key={x.id} className={tab===x.id?'active':''} onClick={()=>setTab(x.id)} role="tab" aria-selected={tab===x.id}><i className={'bi '+x.icon}/>{x.label}</button>)}
    </div>

    {tab==='groups' && <>
      <div className="production-subnav" role="tablist" aria-label="Production management">
      {([{id:'batches',label:'Livestock Stock-In',icon:'bi-boxes',description:'Record incoming livestock stock and review stock-ins'},{id:'groups',label:'Groups',icon:'bi-diagram-3',description:'Create and review production groups'},] as const).map(x=><button key={x.id} className={productionView===x.id?'active':''} onClick={()=>setProductionView(x.id)} role="tab" aria-selected={productionView===x.id}><i className={'bi '+x.icon}/><span><strong>{x.label}</strong><small>{x.description}</small></span></button>)}
    </div>
      {productionView==='batches' && <div className="row g-3"><div className="col-12 col-xl-5"><section className="content-card production-form-card"><div className="card-heading"><div><h2>Record livestock stock-in</h2><p>Record incoming livestock, then add existing livestock records to this stock-in.</p></div></div>
        <form onSubmit={submit(()=>run(()=>createBatch({name:batchName,livestockType,startDate:batchDate}).unwrap(),'Livestock stock-in recorded.'))} className="production-form">
          <label>Stock-in name<input className="form-control" required value={batchName} onChange={e=>setBatchName(e.target.value)} placeholder="e.g. December cattle stock-in"/></label>
          <label>Livestock type<select className="form-select" value={livestockType} onChange={e=>setLivestockType(e.target.value)}>{['Cattle','Goat','Pig','Poultry','Fish','Sheep','Horse','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Start date<input type="date" className="form-control" required value={batchDate} onChange={e=>setBatchDate(e.target.value)}/></label>
          <button className="btn btn-success" disabled={createBatchLoading}>{createBatchLoading?'Saving…':'Record stock-in'}</button>
        </form>
      </section></div><div className="col-12 col-xl-7"><section className="content-card production-form-card mt-3"><div className="card-heading"><div><h2>Livestock Stock-In Register</h2><p>Incoming livestock records and current stock counts.</p></div><label className="production-status-filter">Status<select className="form-select form-select-sm" value={stockInStatusFilter} onChange={e=>setStockInStatusFilter(e.target.value)}><option value="Active">Active</option><option value="All">All statuses</option>{Array.from(new Set((batches.data??[]).map(x=>x.status).filter(x=>x!=='Active'))).sort().map(status=><option key={status} value={status}>{status}</option>)}</select></label></div><div className="table-responsive"><table className="table table-dark table-hover align-middle production-table production-groups-table production-stockin-table"><thead><tr><th>Stock-In</th><th>Livestock</th><th>Start date</th><th>Livestock / Total amount</th><th>Status</th><th>Action</th></tr></thead><tbody>{visibleBatches.map(x=><tr key={x.id}><td><strong>{x.batchNumber}</strong><small>{x.name}</small></td><td>{x.livestockType}</td><td>{x.startDate}</td><td><strong>{(x.totalLivestock ?? x.memberCount ?? 0).toLocaleString('en-PH')}</strong><small>{money(x.totalPurchaseAmount ?? 0)}</small></td><td><span className="production-status">{x.status}</span></td><td><div className="d-flex align-items-center gap-2">
              <button type="button" className="btn btn-sm production-icon-action production-edit-action" title="Edit stock-in" aria-label={`Edit stock-in ${x.batchNumber}`} onClick={()=>{setEditingBatch(x);setEditBatchName(x.name);setEditBatchType(x.livestockType);setEditBatchDate(x.startDate.slice(0,10));setEditBatchNotes(x.notes??'');}}><i className="bi bi-pencil-square" aria-hidden="true"/></button>
              <button type="button" className="btn btn-sm btn-outline-danger production-icon-action" title="Archive stock-in" aria-label={`Archive stock-in ${x.batchNumber}`} onClick={()=>askToConfirm('Archive stock-in',`Archive stock-in ${x.batchNumber}? Its active livestock entries will be closed, while historical records are preserved.`,'Archive batch',async()=>{await run(()=>deleteBatch(x.id).unwrap(),'Stock-in archived.');})}><i className="bi bi-trash3" aria-hidden="true"/></button>
            </div></td></tr>)}{!visibleBatches.length&&<tr><td colSpan={6} className="text-center text-secondary py-4">No stock-ins found for this status.</td></tr>}</tbody></table></div></section></div>
        <div className="col-12">
          <section className="content-card production-form-card">
            <div className="card-heading"><div><h2>Add livestock to this stock-in</h2><p>Select a stock-in and choose the existing active livestock records to receive into it.</p></div></div>
            <div className="production-form">
              <label>Livestock Stock-In<select className="form-select" value={selectedBatchId} onChange={e=>{setSelectedBatchId(e.target.value);setSelectedBatchLivestockIds([]);}}><option value="">Select stock-in</option>{(batches.data??[]).filter(x=>x.status==='Active').map(x=><option key={x.id} value={x.id}>{x.batchNumber} — {x.name}</option>)}</select></label>
              {selectedBatch && <>
                <div className="row g-3">
                  <div className="col-6 col-lg-3"><div className="stat-card"><span className="stat-label">Total livestock</span><div className="stat-value">{(selectedBatch.totalLivestock ?? selectedBatch.memberCount ?? 0).toLocaleString('en-PH')}</div></div></div>
                  <div className="col-6 col-lg-3"><div className="stat-card"><span className="stat-label">Purchase total</span><div className="stat-value">{money(selectedBatch.totalPurchaseAmount ?? 0)}</div></div></div>
                  <div className="col-6 col-lg-3"><div className="stat-card"><span className="stat-label">Assigned to groups</span><div className="stat-value">{(selectedBatch.assignedLivestock ?? 0).toLocaleString('en-PH')}</div></div></div>
                  <div className="col-6 col-lg-3"><div className="stat-card"><span className="stat-label">Unassigned</span><div className="stat-value">{(selectedBatch.unassignedLivestock ?? selectedBatch.totalLivestock ?? selectedBatch.memberCount ?? 0).toLocaleString('en-PH')}</div></div></div>
                </div>
                <div className="table-responsive mt-3"><table className="table table-dark table-hover align-middle production-table"><thead><tr><th>Tag</th><th>Livestock</th><th>Breed</th><th>Purchase amount</th><th>Group status</th><th>Action</th></tr></thead><tbody>
                  {(batchMembers.data??[]).map(animal=><tr key={animal.id}><td>{animal.tagNumber}</td><td><strong>{animal.name}</strong></td><td>{animal.breed??'—'}</td><td>{money(animal.purchaseAmount??0)}</td><td><span className="production-status">{animal.isAssignedToGroup?'Assigned':'Unassigned'}</span></td><td><button type="button" className="btn btn-sm btn-outline-danger production-icon-action" disabled={animal.isAssignedToGroup} title={animal.isAssignedToGroup?'Remove from its group first':'Remove from stock-in'} onClick={()=>askToConfirm('Remove livestock from stock-in',`Remove ${animal.tagNumber} — ${animal.name} from stock-in ${selectedBatch.batchNumber}?`,'Remove livestock',async()=>{await run(()=>removeBatchMember({batchId:selectedBatch.id,livestockId:animal.livestockId}).unwrap(),'Livestock removed from stock-in.');})}><i className="bi bi-trash3" aria-hidden="true"/></button></td></tr>)}
                  {!batchMembers.data?.length&&<tr><td colSpan={6} className="text-center text-secondary py-3">No livestock recorded in this stock-in yet.</td></tr>}
                </tbody></table></div>
                <div className="mt-3"><strong>Available active livestock</strong><small className="d-block text-secondary">Only {selectedBatch.livestockType} records are shown. Select multiple animals to add.</small>
                  <div className="row g-2 mt-1">{(livestock.data?.items??[]).filter(animal=>animal.type.toLowerCase()===selectedBatch.livestockType.toLowerCase() && !(batchMembers.data??[]).some(member=>member.livestockId===animal.id)).map(animal=><div className="col-12 col-md-6 col-xl-4" key={animal.id}><label className="d-flex align-items-center gap-2 p-2 rounded border"><input type="checkbox" checked={selectedBatchLivestockIds.includes(animal.id)} onChange={e=>setSelectedBatchLivestockIds(current=>e.target.checked?[...current,animal.id]:current.filter(id=>id!==animal.id))}/><span><strong>{animal.tagNumber}</strong><small className="d-block">{animal.name}</small></span><span className="ms-auto">{money(animal.purchaseAmount ?? animal.acquisitionCost ?? 0)}</span></label></div>)}</div>
                  <button type="button" className="btn btn-success mt-3" disabled={!selectedBatchLivestockIds.length||addBatchMembersLoading} onClick={()=>void run(()=>addBatchMembers({batchId:selectedBatch.id,livestockIds:selectedBatchLivestockIds,joinedOn:today()}).unwrap(),'Livestock added to stock-in.').then(succeeded=>{if(succeeded)setSelectedBatchLivestockIds([]);})}>{addBatchMembersLoading?'Adding…':`Add selected livestock (${selectedBatchLivestockIds.length})`}</button>
                </div>
              </>}
            </div>
          </section>
        </div></div>}
      {productionView==='groups' && <div className="row g-3"><div className="col-12 col-xl-5"><section className="content-card production-form-card mt-3"><div className="card-heading"><div><h2>Create a production group</h2><p>Split a batch into a purpose-specific group.</p></div></div>
        <form onSubmit={submit(()=>run(()=>createGroup({batchId:groupBatch,name:groupName,purpose,startDate:groupDate}).unwrap(),'Production group created.'))} className="production-form">
          <label>Source Stock-In<select className="form-select" required value={groupBatch} onChange={e=>setGroupBatch(e.target.value)}><option value="">Select batch</option>{(batches.data??[]).filter(x=>x.status==='Active').map(x=><option key={x.id} value={x.id}>{x.batchNumber} — {x.name}</option>)}</select></label>
          <label>Group name<input className="form-control" required value={groupName} onChange={e=>setGroupName(e.target.value)} placeholder="e.g. Fattening group A"/></label>
          <label>Purpose<select className="form-select" value={purpose} onChange={e=>setPurpose(e.target.value as ProductionPurpose)}>{purposes.map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Start date<input type="date" className="form-control" required value={groupDate} onChange={e=>setGroupDate(e.target.value)}/></label>
          <button className="btn btn-success" disabled={createGroupLoading||!groupBatch}>{createGroupLoading?'Saving…':'Create group'}</button>
        </form>
      </section></div><div className="col-12 col-xl-7"><section className="content-card production-form-card"><div className="card-heading"><div><h2>Production groups</h2><p>Current groups, purposes, and assigned animal counts.</p></div><label className="production-status-filter">Status<select className="form-select form-select-sm" value={groupStatusFilter} onChange={e=>setGroupStatusFilter(e.target.value)}><option value="Active">Active</option><option value="All">All statuses</option>{Array.from(new Set(productionGroups.map(x=>x.status).filter(x=>x!=='Active'))).sort().map(status=><option key={status} value={status}>{status}</option>)}</select></label></div><div className="table-responsive mt-3"><table className="table table-dark table-hover align-middle production-table"><thead><tr><th>Group</th><th>Batch</th><th>Purpose</th><th>Animals</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visibleProductionGroups.map(x=><Fragment key={x.id}><tr><td><div className="production-group-identity"><button type="button" className="production-group-toggle" aria-expanded={expandedGroupId===x.id} onClick={()=>setExpandedGroupId(expandedGroupId===x.id?null:x.id)}>{expandedGroupId===x.id?'Hide livestock':'View livestock'}</button><div><strong>{x.groupNumber}</strong><small>{x.name}</small></div></div></td><td>{x.batchNumber??'—'}</td><td>{x.purpose}</td><td>{x.memberCount}</td><td><span className="production-status">{x.status}</span></td><td><button type="button" className="btn btn-sm btn-outline-danger production-icon-action" title="Archive group" aria-label={`Archive group ${x.groupNumber}`} onClick={()=>askToConfirm('Archive production group',`Archive group ${x.groupNumber} and close its active livestock memberships? The livestock records and history will be preserved.`,'Archive group',async()=>{await run(()=>deleteGroup(x.id).unwrap(),'Production group archived.');})}><i className="bi bi-trash3" aria-hidden="true"/></button></td></tr>{expandedGroupId===x.id&&<tr key={x.id+'-members'}><td colSpan={6}><GroupLivestockDetails groupId={x.id} batchId={x.batchId} onRemove={(member)=>askToConfirm('Remove livestock from group',`Remove ${member.tagNumber} — ${member.name} from this group? The livestock record itself will not be deleted.`,'Remove from group',async()=>{await run(()=>removeGroupMember({groupId:x.id,livestockId:member.livestockId}).unwrap(),'Livestock removed from group.');})}/></td></tr>}</Fragment>)}{!visibleProductionGroups.length&&<tr><td colSpan={6} className="text-center text-secondary py-4">No production groups found for this status.</td></tr>}</tbody></table></div>
      </section></div></div>}

    </>}

    {tab==='inventory' && <div className="row g-3">
      <div className="col-12 col-xl-5"><section className="content-card production-form-card"><div className="card-heading"><div><h2>Add feed product</h2><p>Maintain a catalog of feeds used on the farm.</p></div></div><form className="production-form" onSubmit={submit(()=>run(()=>createProduct({name:productName,brand:productBrand||undefined,defaultUnitWeightKg:Number(productUnit)}).unwrap(),'Feed product added.'))}>
        <label>Product name<input className="form-control" required value={productName} onChange={e=>setProductName(e.target.value)} placeholder="e.g. Cattle grower pellets"/></label>
        <label>Brand<input className="form-control" value={productBrand} onChange={e=>setProductBrand(e.target.value)} placeholder="Optional"/></label>
        <label>Default package weight (kg)<input type="number" min="0" step="0.001" className="form-control" value={productUnit} onChange={e=>setProductUnit(e.target.value)}/></label>
        <button className="btn btn-success" disabled={createProductLoading}>{createProductLoading?'Saving…':'Add product'}</button>
      </form></section>
      <section className="content-card production-form-card mt-3"><div className="card-heading"><div><h2>Add supplier</h2><p>Keep supplier contact details.</p></div></div><form className="production-form" onSubmit={submit(()=>run(()=>createSupplier({name:supplierName,phoneNumber:supplierPhone||undefined}).unwrap(),'Supplier added.'))}>
        <label>Supplier name<input className="form-control" required value={supplierName} onChange={e=>setSupplierName(e.target.value)} placeholder="Supplier or store name"/></label>
        <label>Phone number<input className="form-control" value={supplierPhone} onChange={e=>setSupplierPhone(e.target.value)} placeholder="Contact number"/></label>
        <button className="btn btn-success" disabled={createSupplierLoading}>{createSupplierLoading?'Saving…':'Add supplier'}</button>
      </form></section></div>
      <div className="col-12 col-xl-7"><section className="content-card production-form-card"><div className="card-heading"><div><h2>Stock on hand</h2><p>Calculated from purchases, consumption, and adjustments.</p></div></div><div className="table-responsive"><table className="table table-dark table-hover align-middle production-table production-data-table production-inventory-table"><thead><tr><th>Feed product</th><th>Brand</th><th className="text-end">Available (kg)</th></tr></thead><tbody>{(stock.data??[]).map(x=><tr key={x.id}><td><strong>{x.name}</strong></td><td>{x.brand??'—'}</td><td className="text-end fw-semibold">{x.quantityOnHandKg.toLocaleString(undefined,{maximumFractionDigits:3})}</td></tr>)}{!stock.data?.length&&<tr><td colSpan={3} className="text-center text-secondary py-4">No feed stock recorded.</td></tr>}</tbody></table></div></section>
      <section className="content-card production-form-card mt-3"><div className="card-heading"><div><h2>Feed catalog</h2><p>Registered feed products and suppliers.</p></div></div><div className="row g-3"><div className="col-12 col-md-6"><h3 className="production-subheading">Products</h3>{(products.data??[]).map(x=><div className="production-list-row" key={x.id}><span><strong>{x.name}</strong><small>{x.brand??'No brand'}</small></span><b>{x.defaultUnitWeightKg} kg/unit</b></div>)}</div><div className="col-12 col-md-6"><h3 className="production-subheading">Suppliers</h3>{(suppliers.data??[]).map(x=><div className="production-list-row" key={x.id}><span><strong>{x.name}</strong><small>{x.phoneNumber??'No contact'}</small></span><span className="production-status">{x.isActive?'Active':'Inactive'}</span></div>)}</div></div></section></div>
    </div>}

    {tab==='purchases' && <div className="row g-3"><div className="col-12 col-xl-5"><section className="content-card production-form-card"><div className="card-heading"><div><h2>Record feed purchase</h2><p>Each purchase creates a separate stock lot.</p></div></div><form className="production-form purchase-entry-form" onSubmit={submit(()=>run(()=>createPurchase({feedProductId:purchaseProduct,feedSupplierId:purchaseSupplier,purchaseReference:'FEED-'+Date.now(),purchaseDate,packageCount:Number(packageCount),unitWeightKg:Number(unitWeight),quantityPurchasedKg:Number(packageCount)*Number(unitWeight),pricePerPackage:Number(price),discountAmount:0,deliveryCost:Number(delivery),productionGroupId:purchaseGroup||undefined}).unwrap(),'Purchase recorded and stock updated.'))}>
        <div className="purchase-form-section">
          <div className="purchase-section-heading"><span className="purchase-section-number">1</span><div><strong>Purchase details</strong><small>Choose the feed, supplier, and purchase date.</small></div></div>
          <div className="purchase-form-grid">
            <label>Feed product<select className="form-select" required value={purchaseProduct} onChange={e=>setPurchaseProduct(e.target.value)}><option value="">Select product</option>{(products.data??[]).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
            <label>Supplier<select className="form-select" required value={purchaseSupplier} onChange={e=>setPurchaseSupplier(e.target.value)}><option value="">Select supplier</option>{(suppliers.data??[]).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
            <label className="purchase-date-field">Purchase date<input type="date" className="form-control" required value={purchaseDate} onChange={e=>setPurchaseDate(e.target.value)}/></label>
          </div>
        </div>
        <div className="purchase-form-section">
          <div className="purchase-section-heading"><span className="purchase-section-number">2</span><div><strong>Quantity</strong><small>Enter the number of packages and the weight of each package.</small></div></div>
          <div className="purchase-form-grid">
            <label>Quantity (packages)<input type="number" min="0.01" step="0.01" className="form-control" required value={packageCount} onChange={e=>setPackageCount(e.target.value)}/></label>
            <label>Weight per package (kg)<input type="number" min="0.001" step="0.001" className="form-control" required value={unitWeight} onChange={e=>setUnitWeight(e.target.value)}/></label>
          </div>
          <div className="purchase-quantity-summary"><span>Total feed quantity</span><strong>{(Number(packageCount||0)*Number(unitWeight||0)).toLocaleString('en-PH',{maximumFractionDigits:3})} kg</strong><small>{Number(packageCount||0).toLocaleString('en-PH')} package(s) × {Number(unitWeight||0).toLocaleString('en-PH')} kg each</small></div>
        </div>
        <div className="purchase-form-section">
          <div className="purchase-section-heading"><span className="purchase-section-number">3</span><div><strong>Cost</strong><small>Set the package price and any delivery charge.</small></div></div>
          <div className="purchase-form-grid">
            <label>Price per package (₱)<input type="number" min="0" step="0.01" className="form-control" value={price} onChange={e=>setPrice(e.target.value)} placeholder="Enter price for one package"/></label>
            <label>Delivery cost (₱)<input type="number" min="0" step="0.01" className="form-control" value={delivery} onChange={e=>setDelivery(e.target.value)}/></label>
          </div>
          <div className="purchase-total"><span>Purchase total</span><strong>{money(purchaseTotal)}</strong><small>{Number(packageCount||0).toLocaleString('en-PH')} package(s) × {money(Number(price||0))} + {money(Number(delivery||0))} delivery</small></div>
        </div>
        <div className="purchase-form-section purchase-assignment-section">
          <div className="purchase-section-heading"><span className="purchase-section-number">4</span><div><strong>Inventory assignment</strong><small>Optionally assign this purchase to a production group.</small></div></div>
          <label>Assign to group (optional)<select className="form-select" value={purchaseGroup} onChange={e=>setPurchaseGroup(e.target.value)}><option value="">General inventory</option>{productionGroups.map(x=><option key={x.id} value={x.id}>{x.groupNumber} — {x.name}</option>)}</select></label>
        </div>
        <button className="btn btn-success purchase-save-button" disabled={createPurchaseLoading||!purchaseProduct||!purchaseSupplier}>{createPurchaseLoading?'Saving…':'Save purchase'}</button>
      </form></section></div><div className="col-12 col-xl-7"><section className="content-card production-form-card"><div className="card-heading align-items-center flex-wrap gap-3"><div><h2>Purchase history</h2><p>Track each purchase lot and its remaining quantity.</p></div><label className="production-status-filter">Production group<select className="form-select form-select-sm" value={purchaseHistoryGroupFilter} onChange={e=>setPurchaseHistoryGroupFilter(e.target.value)}><option value="All">All groups</option><option value="">General inventory</option>{productionGroups.map(group=><option key={group.id} value={group.id}>{group.groupNumber} — {group.name}</option>)}</select></label></div><div className="row g-2 mb-3 purchase-summary-grid"><div className="col-12 col-md-4"><div className="stat-card purchase-summary-card"><span className="stat-label">Total purchase cost</span><div className="stat-value">{money(filteredPurchaseSummary.totalCost)}</div><div className="stat-foot">Value of recorded feed purchases</div></div></div><div className="col-6 col-md-4"><div className="stat-card purchase-summary-card"><span className="stat-label">Total purchased</span><div className="stat-value">{filteredPurchaseSummary.quantityPurchasedKg.toLocaleString('en-PH',{maximumFractionDigits:3})} <small>kg</small></div><div className="stat-foot">Feed quantity purchased</div></div></div><div className="col-6 col-md-4"><div className="stat-card purchase-summary-card"><span className="stat-label">Remaining feed</span><div className="stat-value">{filteredPurchaseSummary.remainingKg.toLocaleString('en-PH',{maximumFractionDigits:3})} <small>kg</small></div><div className="stat-foot">Available across purchase lots</div></div></div></div><div className="table-responsive"><table className="table table-dark table-hover align-middle production-table production-data-table production-purchase-table"><thead><tr><th>Product / supplier</th><th>Date</th><th className="text-end">Remaining</th><th className="text-end">Total</th><th>Action</th></tr></thead><tbody>{filteredPurchases.map(x=><tr key={x.id}><td><strong>{x.productName}</strong><small>{x.supplierName} · {x.status}</small></td><td>{x.purchaseDate}</td><td className="text-end">{x.remainingKg.toLocaleString(undefined,{maximumFractionDigits:3})} kg</td><td className="text-end">{money(x.totalCost)}</td><td><button type="button" className="btn btn-sm btn-outline-danger" disabled={removePurchaseLoading} onClick={()=>askToConfirm('Remove feed purchase','Remove this purchase lot? Purchases with consumption or stock adjustments cannot be removed.','Remove purchase',async()=>{await run(()=>removePurchase(x.id).unwrap(),'Purchase removed.');})}>Remove</button></td></tr>)}{!filteredPurchases.length&&<tr><td colSpan={5} className="text-center text-secondary py-4">No purchases found for this group.</td></tr>}</tbody></table></div></section></div></div>}

    {tab==='consumption' && <div className="row g-3"><div className="col-12 col-xl-5"><section className="content-card production-form-card"><div className="card-heading"><div><h2>Record feed consumption</h2><p>Record the feed used by a production group. Consumption is always measured in kilograms.</p></div></div><form className="production-form purchase-entry-form" onSubmit={submit(()=>run(()=>createConsumption({feedProductId:selectedPurchase!.feedProductId,feedPurchaseId:consumePurchase,productionGroupId:consumeGroup,consumptionDate:consumeDate,quantityKg:Number(consumeQty)}).unwrap(),'Consumption recorded and stock reduced.'))}>
        <div className="purchase-form-section">
          <div className="purchase-section-heading"><span className="purchase-section-number">1</span><div><strong>Feed source</strong><small>Select the purchase lot from which feed will be used.</small></div></div>
          <label>Purchase lot<select className="form-select" required value={consumePurchase} onChange={e=>{setConsumePurchase(e.target.value);setConsumeQty('');}}><option value="">Select available lot</option>{(purchases.data??[]).filter(x=>x.remainingKg>0).map(x=><option key={x.id} value={x.id}>{x.productName} · {x.purchaseDate} · {x.remainingKg.toLocaleString(undefined,{maximumFractionDigits:3})} kg left</option>)}</select></label>
          {selectedPurchase&&<div className="consumption-available"><span>Available in selected lot</span><strong>{selectedPurchase.remainingKg.toLocaleString(undefined,{maximumFractionDigits:3})} kg</strong></div>}
        </div>
        <div className="purchase-form-section">
          <div className="purchase-section-heading"><span className="purchase-section-number">2</span><div><strong>Consumption details</strong><small>Choose the group receiving the feed and record the date and amount used.</small></div></div>
          <div className="purchase-form-grid">
            <label>Production group<select className="form-select" required value={consumeGroup} onChange={e=>setConsumeGroup(e.target.value)}><option value="">Select group</option>{productionGroups.map(x=><option key={x.id} value={x.id}>{x.groupNumber} — {x.name}</option>)}</select></label>
            <label>Consumption date<input type="date" className="form-control" required value={consumeDate} onChange={e=>setConsumeDate(e.target.value)}/></label>
          </div>
          <label>Quantity consumed (kg)<input type="number" min="0.001" step="0.001" max={selectedPurchase?.remainingKg} className="form-control" required value={consumeQty} onChange={e=>setConsumeQty(e.target.value)} placeholder="Enter amount used in kilograms"/></label>
          {selectedPurchase&&Number(consumeQty)>0&&<div className="consumption-result"><div><span>Remaining after consumption</span><strong>{Math.max(0,selectedPurchase.remainingKg-Number(consumeQty)).toLocaleString(undefined,{maximumFractionDigits:3})} kg</strong></div><small>{selectedPurchase.remainingKg.toLocaleString(undefined,{maximumFractionDigits:3})} kg available − {Number(consumeQty).toLocaleString(undefined,{maximumFractionDigits:3})} kg used</small></div>}
        </div>
        <button className="btn btn-success purchase-save-button" disabled={createConsumptionLoading||!selectedPurchase||!consumeGroup||Number(consumeQty)<=0||Number(consumeQty)>selectedPurchase.remainingKg}>{createConsumptionLoading?'Saving…':'Record consumption'}</button>
      </form></section></div><div className="col-12 col-xl-7"><section className="content-card production-form-card"><div className="card-heading align-items-center flex-wrap gap-3"><div><h2>Consumption history</h2><p>Feed used by each production group, with cost valued from its purchase lot.</p></div><div className="d-flex align-items-center gap-3 flex-wrap"><label className="production-status-filter">Production group<select className="form-select form-select-sm" value={consumptionHistoryGroupFilter} onChange={e=>setConsumptionHistoryGroupFilter(e.target.value)}><option value="All">All groups</option>{productionGroups.map(group=><option key={group.id} value={group.id}>{group.groupNumber} — {group.name}</option>)}</select></label><div className="text-end"><small className="d-block text-secondary">Filtered consumption cost</small><strong className="fs-5 text-success">{money(filteredConsumptionCost)}</strong></div></div></div><div className="table-responsive"><table className="table table-dark table-hover align-middle production-table production-data-table production-consumption-table"><thead><tr><th>Date</th><th>Group</th><th>Feed / lot</th><th className="text-end">Quantity</th><th className="text-end">Total cost</th></tr></thead><tbody>{filteredConsumption.map(x=><tr key={x.id}><td>{x.consumptionDate}</td><td>{x.groupName??'—'}</td><td><strong>{x.productName}</strong><small>{x.purchaseReference}</small></td><td className="text-end">{x.quantityKg.toLocaleString(undefined,{maximumFractionDigits:3})} kg</td><td className="text-end fw-semibold">{money(consumptionCost(x))}</td></tr>)}{!filteredConsumption.length&&<tr><td colSpan={5} className="text-center text-secondary py-4">No consumption found for this group.</td></tr>}</tbody></table></div></section></div></div>}
  </div>;
}


function GroupLivestockDetails({groupId,batchId,onRemove}:{groupId:string;batchId:string;onRemove:(member:ProductionGroupMember)=>void}) {
  const {data:members,isLoading,error}=useGetGroupMembersQuery(groupId);
  const {data:batchMembers,isLoading:batchMembersLoading}=useGetBatchMembersQuery(batchId,{skip:!batchId});
  const [addGroupMember,{isLoading:adding}]=useAddGroupMemberMutation();
  const [selectedLivestockIds,setSelectedLivestockIds]=useState<string[]>([]);
  const [addError,setAddError]=useState('');
  const availableLivestock=(batchMembers??[]).filter(animal=>!animal.isAssignedToGroup);
  const addSelected=async()=>{
    setAddError('');
    try {
      for(const livestockId of selectedLivestockIds) {
        await addGroupMember({id:groupId,body:{livestockId,joinedOn:today()}}).unwrap();
        setSelectedLivestockIds(current=>current.filter(id=>id!==livestockId));
      }
    } catch(error) {
      const e=error as {data?:string|{title?:string;detail?:string}};
      const d=e.data;
      setAddError(typeof d==='string'?d:(d?.detail||d?.title||'Unable to assign one or more livestock records.'));
    }
  };
  if(isLoading) return <div className="group-livestock-state">Loading livestock details…</div>;
  if(error) return <div className="group-livestock-state error">Unable to load this group's livestock. Please refresh and try again.</div>;
  return <section className="group-livestock-panel">
    <div className="group-livestock-heading">
      <div><strong>Assigned livestock</strong><small>Animals currently active in this group</small></div>
      <span className="group-animal-count">{members?.length ?? 0} {(members?.length ?? 0) === 1 ? 'animal' : 'animals'}</span>
    </div>
    <div className="group-add-livestock">
      <div className="group-livestock-heading">
        <div><strong>Add livestock to this group</strong><small>Only unassigned livestock from this group's parent batch are available.</small></div>
        <span className="group-animal-count">{availableLivestock.length} available</span>
      </div>
      {batchMembersLoading ? <div className="group-livestock-state">Loading available batch livestock…</div> :
        <>{availableLivestock.length ? <div className="row g-2 mt-1">{availableLivestock.map(animal=><div className="col-12 col-md-6 col-xl-4" key={animal.livestockId}><label className="d-flex align-items-center gap-2 p-2 rounded border"><input type="checkbox" checked={selectedLivestockIds.includes(animal.livestockId)} onChange={e=>setSelectedLivestockIds(current=>e.target.checked?[...current,animal.livestockId]:current.filter(id=>id!==animal.livestockId))}/><span><strong>{animal.tagNumber}</strong><small className="d-block">{animal.name}</small></span></label></div>)}</div> : <div className="group-livestock-state">No unassigned livestock is available in this batch.</div>}
        <button type="button" className="btn btn-success btn-sm mt-3" disabled={!selectedLivestockIds.length||adding} onClick={()=>void addSelected()}>{adding?'Adding…':'Add selected livestock ('+selectedLivestockIds.length+')'}</button>
        {addError&&<div className="alert alert-danger py-2 mt-2 mb-0" role="alert">{addError}</div>}</>}
    </div>
    <div className="table-responsive">
      <table className="table align-middle mb-0 group-livestock-table">
        <thead><tr><th>Tag number</th><th>Livestock</th><th>Type / breed</th><th>Gender</th><th className="text-end">Current weight</th><th>Joined date</th><th className="text-end">Action</th></tr></thead>
        <tbody>
          {(members??[]).map(member=><tr key={member.id}>
            <td><span className="livestock-tag">{member.tagNumber || 'No tag'}</span></td>
            <td><strong className="livestock-name">{member.name || 'Unnamed livestock'}</strong></td>
            <td><span>{member.type || '—'}</span>{member.breed && <small className="livestock-subdetail">{member.breed}</small>}</td>
            <td>{member.gender || '—'}</td>
            <td className="text-end"><strong className="livestock-weight">{member.currentWeight != null ? `${member.currentWeight.toLocaleString()} kg` : 'Not recorded'}</strong></td>
            <td>{member.joinedOn || '—'}</td>
            <td className="text-end"><button type="button" className="btn btn-sm btn-outline-danger production-icon-action" title="Remove from group" aria-label={`Remove ${member.tagNumber || member.name} from group`} onClick={()=>onRemove(member)}><i className="bi bi-trash3" aria-hidden="true"/></button></td>
          </tr>)}
          {!members?.length&&<tr><td colSpan={7} className="group-livestock-empty">No livestock assigned to this group yet.</td></tr>}
        </tbody>
      </table>
    </div>
  </section>;
}
