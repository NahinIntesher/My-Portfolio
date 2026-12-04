export default function PageHead({ title }: { title: string }) {
  return <header className="page-heading academic-page-heading">
    <h1 className="page-title">{title}<span className="heading-dot">.</span></h1>
  </header>;
}
