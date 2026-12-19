import profile from "../../data/profile";
import { assetUrl } from "../../utils/text";

export default function ResumeCover() {
  const cover = profile.resumeCover;
  return (
    <section className="resume-paper resume-cover" aria-label="이력서 첫 장">
      <header className="resume-cover-header">
        <div className="resume-cover-identity">
          <p className="resume-cover-eyebrow">Wise Developer</p>
          <h1>{profile.name}</h1>
          <div className="resume-cover-message">
            <p className="resume-cover-tagline">{cover.tagline}</p>
            <p className="resume-cover-role">{cover.role}</p>
          </div>
        </div>
        <div className="resume-cover-portrait-frame">
          <img className="resume-cover-portrait" src={assetUrl(cover.image)}
            alt={`${profile.name} 증명사진`} width="160" height="214" />
        </div>
      </header>

      <dl className="resume-cover-meta">
        <div><dt>BIRTH</dt><dd>{profile.birthDate.replaceAll("-", ".")}</dd></div>
        <div><dt>EXPERIENCE</dt><dd>{profile.careerSummary.replace(/^약\s*/, "")}</dd></div>
        <div><dt>PORTFOLIO</dt><dd><a href={profile.links.portfolio}>{profile.links.portfolio.replace(/^https?:\/\//, "")}</a></dd></div>
      </dl>

      <section className="resume-cover-section" aria-labelledby="resume-about-title">
        <h2 id="resume-about-title">ABOUT</h2>
        <h3>{cover.heading}</h3>
        <div className="resume-cover-prose">
          {cover.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section className="resume-cover-section resume-cover-stack" aria-labelledby="resume-stack-title">
        <h2 id="resume-stack-title">TECH STACK</h2>
        <dl>
          {cover.techStack.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </section>
      <footer className="resume-page-number">1 / 3</footer>
    </section>
  );
}
