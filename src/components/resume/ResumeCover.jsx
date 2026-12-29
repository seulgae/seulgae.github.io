import { FiBriefcase, FiGithub, FiMail } from "react-icons/fi";
import { highlights } from "../../data/careerContent";
import profile from "../../data/profile";
import { assetUrl } from "../../utils/text";

export default function ResumeCover() {
  const { name, email, links, resumeCover } = profile;
  return (
    <header className="resume-intro">
      <div>
        <div className="resume-identity"><h1>{name}</h1><strong>{resumeCover.jobTitle}</strong></div>
        <p className="resume-intro-tagline">
          {resumeCover.tagline}{" "}
          <strong className="resume-intro-role">{resumeCover.role}</strong>
        </p>
        <ul className="resume-highlights" aria-label="대표 성과">
          {highlights.map(({ label, metric }) => (
            <li key={label}>{label} <strong>{metric}</strong></li>
          ))}
        </ul>
        <div className="resume-contact">
          <a href={`mailto:${email}`}><FiMail aria-hidden="true" />{email}</a>
          <a href={links.portfolio}><FiBriefcase aria-hidden="true" />{links.portfolio.replace(/^https?:\/\//, "")}</a>
          <a href={links.github}><FiGithub aria-hidden="true" />{links.github.replace(/^https?:\/\//, "")}</a>
        </div>
      </div>
      <img src={assetUrl(resumeCover.image)} alt={`${name} 증명사진`} width="120" height="160" />
    </header>
  );
}
