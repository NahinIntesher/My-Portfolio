export default function PageHead({ title, lede }: { no: string; title: string; tag: string; lede?: string }) {
  return <header className="page-heading academic-page-heading">
    <h1 className="page-title">{title}<span className="heading-dot">.</span></h1>
    {lede && <p>{lede}</p>}
  </header>;
}
