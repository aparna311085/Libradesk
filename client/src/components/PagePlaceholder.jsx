function PagePlaceholder({
  title,
  description,
  icon: Icon,
  placeholderTitle,
  placeholderDescription,
}) {
  return (
    <section className="page-section">
      <header className="page-heading">
        <div>
          <p className="eyebrow">LIBRARY MANAGEMENT</p>
          <h1>{title}</h1>
          <p className="page-description">{description}</p>
        </div>
      </header>

      <div className="placeholder-card">
        <div className="placeholder-content">
          <span className="placeholder-icon">
            <Icon size={25} strokeWidth={1.8} />
          </span>
          <h2>{placeholderTitle}</h2>
          <p>{placeholderDescription}</p>
          <span className="coming-soon">Coming soon</span>
        </div>
      </div>
    </section>
  )
}

export default PagePlaceholder
