import profile from "../../data/profile";
import education from "../../data/education";
import awards from "../../data/awards";
import licenses from "../../data/licenses";

export default function ResumeCredentials() {
  return (
    <>
      <section className="resume-record-section resume-awards" aria-labelledby="resume-awards-title">
        <h2 id="resume-awards-title">AWARDS</h2>
        {awards.map((item) => (
          <article className="resume-record-entry" key={item.id}>
            <div className="resume-record-title"><h3>{item.title}</h3><span>{item.date}</span></div>
            <p>{item.description}</p>
          </article>
        ))}
      </section>

      <div className="resume-credentials-grid">
        <section className="resume-record-section" aria-labelledby="resume-certification-title">
          <h2 id="resume-certification-title">CERTIFICATION</h2>
          {licenses.map((item) => (
            <article className="resume-record-entry" key={item.id}>
              <div className="resume-record-title"><h3>{item.title}</h3><span>{item.date}</span></div>
              <p>{item.description}</p>
            </article>
          ))}
        </section>
        <section className="resume-record-section" aria-labelledby="resume-education-title">
          <h2 id="resume-education-title">EDUCATION</h2>
          {education.map((item) => (
            <article className="resume-record-entry" key={item.id}>
              <div className="resume-record-title"><h3>{item.degree}</h3><span>{item.period}</span></div>
              <p>{item.school} · {item.summary}</p>
            </article>
          ))}
        </section>
      </div>

      <footer className="resume-portfolio-footer">
        <strong>PORTFOLIO</strong>
        <a href={profile.links.portfolio}>{profile.links.portfolio.replace(/^https?:\/\//, "")}</a>
        <span>{profile.name} · {profile.role}</span>
      </footer>
    </>
  );
}
