const metrics = [
  { label: 'Total livestock', value: '—', note: 'Registered animals', icon: 'bi-heart-pulse', tone: 'green' },
  { label: 'Active livestock', value: '—', note: 'Currently active', icon: 'bi-activity', tone: 'blue' },
  { label: 'Recorded expenses', value: '—', note: 'Expense records', icon: 'bi-wallet2', tone: 'amber' },
  { label: 'Health records', value: '—', note: 'Health activities', icon: 'bi-clipboard2-pulse', tone: 'purple' },
];

export function DashboardPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">OVERVIEW</div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Monitor your farm operations at a glance.</p>
        </div>
        <div className="today-label"><i className="bi bi-calendar3 me-2" />Farm overview</div>
      </div>

      <section className="row g-3 mb-4">
        {metrics.map((metric) => (
          <div className="col-12 col-sm-6 col-xl-3" key={metric.label}>
            <div className="metric-card">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <div className="metric-label">{metric.label}</div>
                  <div className="metric-value">{metric.value}</div>
                </div>
                <div className={`metric-icon ${metric.tone}`}><i className={`bi ${metric.icon}`} /></div>
              </div>
              <div className="metric-note">{metric.note}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="row g-3">
        <div className="col-12 col-xl-8">
          <div className="content-card h-100">
            <div className="section-heading">
              <div><h2>Farm activity</h2><p>Recent operational activity will appear here.</p></div>
              <span className="subtle-tag">ACTIVITY</span>
            </div>
            <div className="empty-state">
              <div className="empty-icon"><i className="bi bi-graph-up-arrow" /></div>
              <h3>Activity overview</h3>
              <p>Connect farm modules to start tracking your operations.</p>
            </div>
          </div>
        </div>
        <div className="col-12 col-xl-4">
          <div className="content-card h-100">
            <div className="section-heading">
              <div><h2>Quick access</h2><p>Common farm tasks</p></div>
            </div>
            <div className="quick-link-list">
              <a href="/livestock" className="quick-link"><span className="quick-link-icon"><i className="bi bi-plus-lg" /></span><span><strong>Livestock records</strong><small>Manage registered livestock</small></span><i className="bi bi-chevron-right ms-auto" /></a>
              <div className="quick-link disabled"><span className="quick-link-icon"><i className="bi bi-heart-pulse" /></span><span><strong>Health management</strong><small>Coming in a future module</small></span></div>
              <div className="quick-link disabled"><span className="quick-link-icon"><i className="bi bi-cash-stack" /></span><span><strong>Farm finances</strong><small>Coming in a future module</small></span></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
