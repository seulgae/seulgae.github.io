import { FaCode, FaDatabase, FaLayerGroup, FaServer, FaShieldAlt, FaTools } from "react-icons/fa";
import { SiClaude, SiGithub, SiGithubactions, SiOpenai, SiGooglegemini, SiSubversion, SiJavascript } from "react-icons/si";
import { assetUrl } from "../utils/text";

const logos = [
  [/^jQuery/i, "jquery"],
  [/^Java\b/, "java"], [/^Spring\b/, "spring"], [/^React\b/, "react"],
  [/^Oracle\b/i, "oracle"], [/^MySQL\b/i, "mysql"], [/^Redis\b/i, "redis"],
  [/^Kafka\b/i, "apachekafka"], [/^Apache Tomcat|^Tomcat/i, "tomcat"],
  [/^Linux\b/i, "linux"], [/^Maven\b/i, "maven"], [/^Gradle\b/i, "gradle"],
  [/^GitLab\b/i, "gitlab"], [/^Jenkins\b/i, "jenkins"], [/^SonarQube\b/i, "sonarqube"],
];

/**
 * 기술 이름에 맞는 로고와 명칭을 목록에 표시합니다.
 * @author seulgae
 * @version 1.0, GitHub 및 GitHub Actions 아이콘 추가
 * @see "./TechnologyInventory.jsx"
 * @param {object} props 사용 기술 항목 속성
 * @param {string} props.name 기술 이름
 * @param {string} props.category 기본 아이콘을 선택할 기술 분류
 * @param {string} [props.detail] 해당 기술을 활용한 경험
 * @param {string} [props.level] 숙련도 꼬리표 (기본·운영·개인). 없으면 표시하지 않음
 * @returns {import("react").ReactElement} 기술 목록 항목
 */
export default function ProjectTechnologyItem({ name, category, detail, level }) {
  const logo = logos.find(([pattern]) => pattern.test(name))?.[1];
  const namedIcon = { GitHub: SiGithub, "GitHub Actions": SiGithubactions, Claude: SiClaude, ChatGPT: SiOpenai, Gemini: SiGooglegemini, SVN: SiSubversion }[name]
    || (/^JavaScript/.test(name) ? SiJavascript : null);
  const fallback = { backend: FaLayerGroup, database: FaDatabase, frontend: FaCode, runtime: FaServer, quality: FaShieldAlt }[category] || FaTools;
  const Icon = namedIcon || fallback;
  return (
    <li className="project-technology-item">
      {logo
        ? <img className={`technology-logo logo-${logo}`} src={assetUrl(`tech-logos/${logo}.svg`)} alt="" width="22" height="22" loading="lazy" />
        : <Icon className={`technology-logo technology-icon-${name.toLowerCase()}`} aria-hidden="true" />}
      <span>
        <span className="technology-name">{name}</span>
        {level && <span className="technology-level">{level}</span>}
        {detail && <span className="technology-usage">{detail}</span>}
      </span>
    </li>
  );
}
