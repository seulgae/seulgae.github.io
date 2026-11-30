import { FiSun, FiMoon } from "react-icons/fi";

/**
 * 현재 테마에 맞는 아이콘과 전환 동작을 안내하는 버튼을 표시합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../hooks/useTheme.js"
 * @param {object} props 컴포넌트 속성
 * @param {string} props.theme 현재 테마
 * @param {function} props.onToggle 테마를 바꾸는 콜백
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function ThemeToggle({ theme, onToggle }) {
  const label = theme === "dark" ? "밝은 화면으로 전환" : "어두운 화면으로 전환";
  return (
    <button type="button" className="site-theme-button" aria-label={label} title={label} onClick={onToggle}>
      {theme === "dark" ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
    </button>
  );
}
