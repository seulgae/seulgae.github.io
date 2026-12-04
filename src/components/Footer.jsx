import { FaEnvelope, FaGithub, FaLayerGroup } from "react-icons/fa";
import { paths } from "../routes";
import profile from "../data/profile";
import "../styles/footer.css";

/**
 * 연락처와 GitHub 링크를 표시하고 릴리스로 연결합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../data/profile.js"
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-contact">
          <a href={`mailto:${profile.email}`}>
            <FaEnvelope aria-hidden="true" /> {profile.email}
          </a>
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer">
            <FaGithub aria-hidden="true" /> GitHub
          </a>
          <a href={paths.release} target="_blank" rel="noopener noreferrer">
            <FaLayerGroup aria-hidden="true" /> Release
          </a>
        </div>
        <div className="site-footer-meta">
          <span>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </span>
          <span>Designed &amp; Developed by {profile.name}</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
