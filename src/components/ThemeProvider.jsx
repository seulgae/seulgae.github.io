import { createContext, useState } from "react";

export const ThemeContext = createContext(null);

/**
 * 페이지 이동 중 포트폴리오와 릴리스 화면이 사용하는 테마 상태를 제공합니다.
 * @author seulgae
 * @version 1.0, 화면 역할과 사용 방법 문서화
 * @see "../hooks/useTheme.js"
 * @param {object} props 컴포넌트 속성
 * @param {import('react').ReactNode} props.children 테마 상태를 사용하는 하위 화면
 * @returns {import("react").ReactElement} 렌더링할 화면 요소
 */
export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  const toggleTheme = () => setTheme((current) => current === "dark" ? "light" : "dark");

  return <ThemeContext.Provider value={[theme, toggleTheme]}>{children}</ThemeContext.Provider>;
}
