import education from "../../data/education";
import awards from "../../data/awards";
import licenses from "../../data/licenses";

function DatedCredential({ title, date, issuer }) {
  return (
    <li>
      <div className="resume-dated-credential">
        <span>{title}</span>{" "}
        <time dateTime={date.replaceAll(".", "-")}>{date.slice(0, 7)}</time>
      </div>
      <span className="resume-credential-detail">{issuer}</span>
    </li>
  );
}

export default function ResumeCredentials() {
  return (
    <div className="resume-credentials-grid">
      <div className="resume-credentials-column">
        <section aria-labelledby="resume-awards-title">
          <h2 id="resume-awards-title">수상 이력</h2>
          <ul>
            {awards.map((item) => (
              <DatedCredential key={item.id} title={item.resumeTitle} date={item.date} issuer={item.issuer} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="resume-certification-title">
          <h2 id="resume-certification-title">보유 자격</h2>
          <ul>
            {licenses.map((item) => (
              <DatedCredential key={item.id} title={item.title} date={item.date} issuer={item.description} />
            ))}
          </ul>
        </section>
      </div>
      <section aria-labelledby="resume-education-title">
        <h2 id="resume-education-title">학력·교육</h2>
        <ul>
          {education.map((item) => (
            <li key={item.id}>
              {item.degree}
              {item.id === "hycu-bachelor" && <span>{item.summary}</span>}
              <span className="resume-credential-detail">
                {item.school} | {item.period}
              </span>
              {item.id !== "hycu-bachelor" && (
                <span className="resume-credential-detail">{item.summary}</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
