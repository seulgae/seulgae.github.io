/**
 * public/ 아래의 정적 파일 경로를 Vite base 경로 기준으로 만들어 줍니다.
 * 배포 base가 바뀌어도 이미지 경로가 깨지지 않습니다.
 */
export function assetUrl(fileName = "") {
  const normalized = fileName.replace(/^\//, "");

  return `${import.meta.env.BASE_URL}${normalized}`;
}

/** 잘못 인코딩된 해시는 무시해 주소 입력만으로 화면이 중단되지 않도록 합니다. */
export function getHashTarget(hash = "") {
  try {
    return decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return "";
  }
}
