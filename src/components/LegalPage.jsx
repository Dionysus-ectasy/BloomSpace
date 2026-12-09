import "./LegalPage.css";

export default function LegalPage({ title, intro, sections }) {
  return (
    <div className="legal-page">
      <div className="legal-wrap">
        <a className="legal-back" href="#signup">
          ← Back to sign up
        </a>

        <h1>{title}</h1>
        <p className="legal-intro">{intro}</p>

        {sections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
