import { useGetLivestockQuery } from './livestockApi';

export function LivestockPage() {
  const { data, isLoading, isError } = useGetLivestockQuery({ page: 1, pageSize: 10 });

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">FARM OPERATIONS</div>
          <h1>Livestock</h1>
          <p className="page-subtitle">View and manage your registered livestock.</p>
        </div>
        <button className="btn btn-primary" disabled><i className="bi bi-plus-lg me-2" />Register livestock</button>
      </div>

      <div className="content-card">
        <div className="section-heading">
          <div><h2>Livestock records</h2><p>Records are loaded from the FarmCentral API.</p></div>
          <span className="subtle-tag">REGISTERED</span>
        </div>
        {isLoading && <div className="table-state"><span className="spinner-border spinner-border-sm me-2" />Loading livestock...</div>}
        {isError && <div className="alert alert-danger">Unable to load livestock. Check that the API is running and VITE_API_URL is configured.</div>}
        {!isLoading && !isError && (
          <div className="table-responsive">
            <table className="table align-middle app-table">
              <thead><tr><th>Display no.</th><th>Tag number</th><th>Name</th><th>Type</th><th>Gender</th><th>Status</th></tr></thead>
              <tbody>
                {data?.items?.length ? data.items.map((animal) => (
                  <tr key={animal.id}>
                    <td className="text-success fw-semibold">#{animal.displayNumber}</td>
                    <td>{animal.tagNumber}</td><td>{animal.name || '—'}</td><td>{animal.type}</td><td>{animal.gender}</td>
                    <td><span className="status-badge">{animal.status}</span></td>
                  </tr>
                )) : <tr><td colSpan={6} className="text-center py-5 text-secondary">No livestock records found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
