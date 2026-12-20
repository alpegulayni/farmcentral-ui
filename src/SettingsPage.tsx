import { useMemo, useState } from 'react';
import {
  useClearDataMutation,
  useGetDataManagementTablesQuery,
  usePreviewDataClearMutation,
  type DataClearPreview,
  type DataManagementTable,
} from './app/services/farmCentralApi';

const EMPTY_TABLES: DataManagementTable[] = [];

interface TreeNode {
  table: DataManagementTable;
  children: TreeNode[];
}

function buildTree(tables: DataManagementTable[]): TreeNode[] {
  const nodes = new Map(tables.map((table) => [table.key, { table, children: [] as TreeNode[] }]));
  const roots: TreeNode[] = [];
  const attached = new Set<string>();

  tables.forEach((table) => {
    const node = nodes.get(table.key)!;
    const parentKey = table.dependsOn?.find((key) => nodes.has(key) && key !== table.key);
    const parent = parentKey ? nodes.get(parentKey) : undefined;
    if (parent && !attached.has(table.key)) {
      parent.children.push(node);
      attached.add(table.key);
    } else if (!attached.has(table.key)) {
      roots.push(node);
      attached.add(table.key);
    }
  });

  // Keep any nodes that could not be attached visible (e.g. unusual cyclic metadata).
  nodes.forEach((node, key) => {
    if (!attached.has(key)) roots.push(node);
  });
  const sort = (items: TreeNode[]) => {
    items.sort((left, right) => left.table.displayName.localeCompare(right.table.displayName));
    items.forEach((item) => sort(item.children));
  };
  sort(roots);
  return roots;
}

function collectKeys(node: TreeNode): string[] {
  return [node.table.key, ...node.children.flatMap(collectKeys)];
}

function DataTreeNode({
  node,
  depth,
  selected,
  onToggle,
  expanded,
  onExpandToggle,
}: {
  node: TreeNode;
  depth: number;
  selected: Set<string>;
  onToggle: (node: TreeNode, checked: boolean) => void;
  expanded: Set<string>;
  onExpandToggle: (key: string) => void;
}) {
  const descendants = collectKeys(node);
  const checkedCount = descendants.filter((key) => selected.has(key)).length;
  const checked = checkedCount === descendants.length;
  const partial = checkedCount > 0 && !checked;

  return (
    <>
      <div className="data-management-tree-row d-flex align-items-center justify-content-between gap-3 py-2 border-bottom" style={{ paddingLeft: depth * 24 + 8 }}>
        <div className="d-flex align-items-center gap-2 flex-grow-1">
          <button type="button" className="btn btn-sm btn-link text-secondary p-0" style={{ width: 20 }} onClick={() => onExpandToggle(node.table.key)} aria-label={expanded.has(node.table.key) ? 'Collapse ' + node.table.displayName : 'Expand ' + node.table.displayName} disabled={!node.children.length}>
            {node.children.length > 0 && <i className={`bi ${expanded.has(node.table.key) ? 'bi-chevron-down' : 'bi-chevron-right'}`} />}
          </button>
          <label className="d-flex align-items-center gap-2 mb-0 flex-grow-1" style={{ cursor: 'pointer' }}>
          <input
            className="form-check-input data-management-checkbox mt-0"
            type="checkbox"
            checked={checked}
            ref={(element) => { if (element) element.indeterminate = partial; }}
            onChange={(event) => onToggle(node, event.target.checked)}
          />
          <span>
            <strong>{node.table.displayName}</strong>
            <small className="d-block text-secondary">{node.table.tableName}</small>
          </span>
          </label>
        </div>
        <span className="data-management-record-count">{node.table.recordCount.toLocaleString()} records</span>
      </div>
      {expanded.has(node.table.key) && node.children.map((child) => (
        <DataTreeNode key={child.table.key} node={child} depth={depth + 1} selected={selected} onToggle={onToggle} expanded={expanded} onExpandToggle={onExpandToggle} />
      ))}
    </>
  );
}

export default function SettingsPage() {
  const { data, isLoading, isError, refetch } = useGetDataManagementTablesQuery();
  const tables = data ?? EMPTY_TABLES;
  const [previewDataClear, previewState] = usePreviewDataClearMutation();
  const [clearData, clearState] = useClearDataMutation();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<DataClearPreview | null>(null);
  const [confirmation, setConfirmation] = useState('');
  const tree = useMemo(() => buildTree(tables), [tables]);
  const allKeys = useMemo(() => tables.map((table) => table.key), [tables]);
  const allSelected = allKeys.length > 0 && allKeys.every((key) => selected.has(key));
  // Start collapsed. Users can expand a branch or use Expand all / Collapse all.
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (key: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleNode = (node: TreeNode, checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      collectKeys(node).forEach((key) => checked ? next.add(key) : next.delete(key));
      return next;
    });
    setPreview(null);
  };

  const createPreview = async () => {
    if (!selected.size) return;
    try {
      const result = await previewDataClear({ tables: [...selected] }).unwrap();
      setPreview(result);
      setConfirmation('');
    } catch {
      setPreview(null);
    }
  };

  const executeClear = async () => {
    if (confirmation !== 'DELETE' || !preview) return;
    try {
      await clearData({ tables: preview.selectedTables }).unwrap();
      setPreview(null);
      setSelected(new Set());
      setConfirmation('');
      await refetch();
    } catch {
      // RTK Query exposes the API error in clearState for display.
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WORKSPACE PREFERENCES</div>
          <h1>Settings</h1>
          <p>Manage your FarmCentral workspace and database records.</p>
        </div>
      </div>

      <section className="content-card mb-4 data-management-card">
        <div className="card-heading data-management-heading">
          <div>
            <h2><i className="bi bi-database-gear me-2" />Data management</h2>
            <p>Select records to review before clearing them from the database.</p>
          </div>
          <button type="button" className="btn btn-outline-secondary data-management-refresh" onClick={() => refetch()} disabled={isLoading}>
            <i className="bi bi-arrow-clockwise me-1" />Refresh
          </button>
        </div>

        <div className="alert alert-warning data-management-protection d-flex gap-2 align-items-start">
          <i className="bi bi-shield-lock fs-5" />
          <div><strong>Deletion is protected.</strong><br />The API currently has no admin authorization, so the execute action remains locked. You can still inspect tables and preview the affected records.</div>
        </div>

        {isLoading && <div className="empty-state"><span className="spinner-border spinner-border-sm text-success me-2" />Loading database tables...</div>}
        {isError && <div className="alert alert-danger">Unable to load database tables. Confirm the backend is deployed and the data-management API is available.</div>}

        {!isLoading && !isError && (
          <>
            <div className="data-management-toolbar d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div><strong>Database hierarchy</strong><small className="d-block text-secondary">Selecting a parent automatically selects its dependent tables.</small></div>
              <div className="data-management-actions d-flex gap-2 flex-wrap">
                <button type="button" className={`btn btn-sm ${allSelected ? 'btn-outline-warning' : 'btn-outline-success'}`} onClick={() => { setSelected(allSelected ? new Set() : new Set(allKeys)); setPreview(null); }}>
                  <i className={`bi ${allSelected ? 'bi-check2-square' : 'bi-check2-all'} me-1`} />{allSelected ? 'Uncheck all' : 'Check all'}
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setExpanded(new Set(allKeys))}><i className="bi bi-arrows-expand me-1" />Expand all</button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setExpanded(new Set())}><i className="bi bi-arrows-collapse me-1" />Collapse all</button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => { setSelected(new Set()); setPreview(null); }}><i className="bi bi-x-circle me-1" />Clear selection</button>
              </div>
            </div>
            {tree.length ? tree.map((node) => (
              <DataTreeNode key={node.table.key} node={node} depth={0} selected={selected} onToggle={toggleNode} expanded={expanded} onExpandToggle={toggleExpand} />
            )) : <div className="empty-state">No mapped database tables were returned.</div>}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
              <span className="data-management-selection-count"><i className="bi bi-check2-circle me-2" />{selected.size} of {allKeys.length} tables selected</span>
              <button type="button" className="btn btn-success" onClick={createPreview} disabled={!selected.size || previewState.isLoading}>
                {previewState.isLoading ? 'Preparing preview...' : 'Preview deletion'}
              </button>
            </div>
            {previewState.isError && <div className="alert alert-danger mt-3 mb-0">Could not prepare the deletion preview. Check the API response.</div>}
          </>
        )}
      </section>

      {preview && (
        <section className="content-card">
          <div className="card-heading">
            <div><h2>Deletion preview</h2><p>Review all dependent tables and record counts before proceeding.</p></div>
            <span className="badge text-bg-warning">{preview.totalRecords.toLocaleString()} records affected</span>
          </div>
          <div className="table-responsive">
            <table className="table align-middle data-management-preview-table">
              <thead><tr><th>TABLE</th><th className="text-end">RECORDS</th></tr></thead>
              <tbody>{preview.counts.map((item) => <tr key={item.key}><td><strong>{item.key}</strong><small className="d-block text-secondary">{item.tableName}</small></td><td className="text-end">{item.recordCount.toLocaleString()}</td></tr>)}</tbody>
              <tfoot><tr><th>Total</th><th className="text-end">{preview.totalRecords.toLocaleString()}</th></tr></tfoot>
            </table>
          </div>
          <div className="alert alert-danger mb-3"><i className="bi bi-exclamation-triangle me-2" />This operation permanently deletes the selected records and their dependent records.</div>
          <label className="form-label" htmlFor="confirm-data-delete">Type DELETE to confirm</label>
          <input id="confirm-data-delete" className="form-control mb-3" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="DELETE" />
          <button type="button" className="btn btn-danger" onClick={executeClear} disabled={confirmation !== 'DELETE' || clearState.isLoading}>
            <i className="bi bi-trash me-2" />Delete selected data
          </button>
          <small className="d-block text-secondary mt-2">The button becomes available when you type DELETE exactly. The backend may still reject execution while its deletion safety configuration or authorization is disabled.</small>
          {clearState.isError && <div className="alert alert-danger mt-3">
            {(() => {
              const error = clearState.error as { status?: number; data?: { message?: string } } | undefined;
              return error?.data?.message ?? (error?.status === 503
                ? 'Data clearing is disabled by the backend safety configuration. The deletion request was not executed.'
                : 'The API rejected the deletion request. No deletion was confirmed.');
            })()}
          </div>}
        </section>
      )}
    </>
  );
}
