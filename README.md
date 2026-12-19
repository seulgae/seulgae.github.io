# Seulgae Portfolio

개인 포트폴리오 사이트(`https://seulgae.github.io`)입니다. React + Vite로 만든 정적 웹 애플리케이션이며 GitHub Pages로 배포합니다.

- **포트폴리오**: https://seulgae.github.io
  - 홈에서 경력 노선도와 간단히 보기를 전환합니다. 노선도로 돌아오면 이전 스크롤 위치를 복원합니다.
  - 기술 인벤토리는 간단히 보기에, 프로젝트별 기술 구성은 노선도에 표시합니다.
  - 프로젝트 상세(`/projects/:slug`): 소개·주요 기능·아키텍처·해결 과정
  - 해결 과정 버튼은 해당 릴리스 A4 문서를 화면 위 팝업으로 엽니다
- **출력용 이력서**: https://seulgae.github.io/resume
  - `src/data/` 단일 출처 데이터를 참조하는 A4 레이아웃, 컬러·흑백 인쇄 선택
- **릴리스 문서**: https://seulgae.github.io/release
  - 프로젝트별 문제 해결 기록을 A4 문서로 정리해 모아 보는 화면
- **기술 블로그**: 별도 저장소([seulgae-tech-blog](https://github.com/seulgae/seulgae-tech-blog))로 옮겼습니다.
  - 주소는 `src/siteConfig.js`의 `techBlogUrl`에서 관리합니다.
  - 옛 주소(`/blog`, `/blog/:slug`)로 들어오면 새 블로그의 같은 글로 이동합니다.

## 사이트 설정

`src/siteConfig.js`에서 공개 여부와 외부 주소를 관리합니다. 바꾼 뒤 다시 빌드·배포하면 적용됩니다.

| 설정 | 값 | 설명 |
| --- | --- | --- |
| `sideProjects` | `"ON"` / `"OFF"` | 사이드 프로젝트 상세 페이지 공개 여부. 홈 노출은 homeStops.js의 hideInRoute도 확인 |
| `techBlogUrl` | 주소 | 프로젝트 화면의 글 링크가 연결되는 기술 블로그 주소 |

## 릴리스(Release) 문서

`src/data/releases.js`의 `releases` 배열에 항목을 넣으면 릴리스 화면에 종이가 한 장 늘어납니다. 문서 본문은 `src/release-docs/`의 A4 문서 컴포넌트입니다.

```js
{
  slug: "redis-permission-cache",
  sources: ["redis-permission-cache-ttl"],   // 이 문서의 바탕이 된 블로그 글 slug
  title: "문서 제목",
  group: "CloudXper 고도화",                  // releaseGroups 중 하나
  summary: "미리보기 요약",
  date: "2025-01-07",
  Component: RedisPermissionCacheDoc,         // src/release-docs/ 의 A4 문서
}
```

- `group`은 같은 파일의 `releaseGroups` 중 하나여야 합니다. (테스트가 막습니다)
- 배열 순서가 종이 번호 순서입니다.
- `sources`에 적힌 글은 프로젝트 상세의 해결 과정 버튼이 블로그 대신 이 문서 팝업을 엽니다. 여러 글을 한 문서로 묶을 때는 `buttonLabel`로 버튼 이름을 정합니다.
- 릴리스 문서가 없는 글은 새 기술 블로그 링크로 엽니다.
- 종이 각도·크기는 `src/styles/release.css` 맨 위 "자주 손볼 값"을 참고합니다.

| 파일 | 역할 |
| --- | --- |
| `src/data/releases.js` | 릴리스 문서 목록과 분류(`releaseGroups`) |
| `src/release-docs/` | 문서별 A4 컴포넌트와 공용 그림(`DocDiagram.jsx`) |
| `src/pages/ReleasePage.jsx` | 원·종이·분류·미리보기 화면 |
| `src/components/ReleaseModal.jsx` | 프로젝트 상세·릴리스 화면에서 여는 문서 팝업 (PDF 인쇄 포함) |
| `src/styles/release.css` · `releaseDoc.css` · `releaseModal.css` | 화면·문서·팝업 스타일 |

## 개인정보와 이미지

- 공개 이미지에는 이력서 사진(`public/resume-portrait.jpg`), 수상 사진(`public/portfolio-evidence/`), 링크 미리보기 이미지(`og-image.png`)와 UI 아이콘이 있습니다. `robots.txt`는 이력서 사진과 수상 사진 경로의 검색 수집을 차단합니다.
- 수상 문서·자격증·화면 캡처처럼 개인정보가 담길 수 있는 이미지는 올리지 않습니다. 2026-12-05에 기존 이미지를 지우고 저장소 이력에서도 제거했습니다.
- 공유 미리보기 이미지(`og:image`)는 쓰지 않습니다.

## 배포 방식

저장소의 **Settings → Pages → Build and deployment → Source**는 **GitHub Actions**로 설정합니다. 실행 설정은 [pages.yml](.github/workflows/pages.yml)에 있습니다.

```text
main에 push 또는 PR 병합
  → Node.js 22 환경 준비
  → npm ci → npm test → npm run build
  → build/ 결과물을 Pages 아티팩트로 업로드
  → GitHub Pages에 배포
```

| 실행 계기 | 테스트·빌드 | 사이트 배포 |
| --- | --- | --- |
| `main`에 push | 실행 | 성공 후 실행 |
| `main` 대상 PR 생성·업데이트 | 실행 | PR 병합 후 `main` 실행에서 배포 |

테스트나 빌드가 실패하면 배포하지 않습니다. 배포 인증은 Actions의 `GITHUB_TOKEN`과 OIDC(`pages: write`, `id-token: write`)를 사용하며, 개인 접근 토큰은 필요 없습니다.

### 배포 결과 확인과 재시도

1. 저장소의 **Actions → Deploy portfolio**를 엽니다.
2. 해당 커밋의 `build`와 `deploy` 작업이 모두 성공했는지 확인합니다.
3. [포트폴리오](https://seulgae.github.io/)와 수정한 페이지를 확인합니다.
4. 일시적인 오류로 실패했다면 해당 실행에서 **Re-run failed jobs**를 선택합니다.

## 변경 기록

| 날짜 | 내용 |
| --- | --- |
| 2026-11-10 | 배포를 `gh-pages` 브랜치 방식에서 GitHub Actions 방식으로 변경 |
| 2026-11-19 | 사용하지 않던 `deploy`·`predeploy` 스크립트와 `gh-pages` 패키지 제거 |
| 2026-12-05 | 기술 블로그를 별도 저장소로 분리, 블로그 소스·글을 저장소 이력에서도 제거 |
| 2026-12-05 | Credentials 섹션 제거, 이력서 사진을 뺀 이미지를 삭제하고 이력에서도 제거 |

## 사용 기술

- React 19 + Vite 8 + React Router DOM 6
- react-icons
- Vitest + Testing Library
- GitHub Pages (정적 호스팅)

## 로컬 실행과 검증

GitHub Actions와 같은 Node.js 22 환경을 기준으로 실행합니다.

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

## 수정할 파일 찾기

아래 경로는 `src/` 기준입니다.

| 수정할 내용 | 파일 |
| --- | --- |
| 소개 문단과 인쇄 표지 문구 | `data/profile.js`의 `intro`, `resumeCover` |
| 노선 순서, 날짜, 사진, 프로젝트 표시 제목 | `data/homeStops.js` |
| 프로젝트별 업무, 기술, 성과 | `data/projects.js` |
| 전세사기 지원 시스템과 애버커스 상세 사례 | `data/projectCases.js`, `data/abacusProjectDetails.js` |
| 기술 인벤토리 항목과 표시 순서 | `data/technologyInventory.js` |
| 기술 분야 분류와 구조도 구성 | `utils/projectTechnologies.js`, `utils/technologyInventory.js` |
| 노선도와 간단히 보기 화면 | `pages/HomePage.jsx`, `components/route/` |
| 보기 전환 애니메이션과 스크롤 복원 | `hooks/useRouteView.js` |
| 노선 진행률과 항목 표시 | `hooks/useRouteProgress.js` |
| 인쇄 모드와 페이지별 프로젝트 배치 | `pages/ResumePage.jsx` |
| 표지, 경력, 수상·자격·학력 | `components/resume/` |
| 주소와 이전 링크 연결 | `routes.js` |

### 성과를 수정할 때

- 공통 결과는 `result`에 작성합니다. 노선도만 짧게 쓰려면 `routeSummary`, 간단히 보기만 짧게 쓰려면 `compactSummary`를 지정합니다. 생략하면 각 화면에서 `result`를 사용합니다.
- 제목은 `title`만 수정합니다. 상세 사례는 고정된 `caseId`로 연결합니다. 새 사례를 추가할 때는 해당 상세 데이터에도 같은 키를 등록합니다.
- 빌링 배치 프로젝트는 `billingOperationsProject`에 있습니다. 노선도·간단히 보기·상세 화면에서 사용하며 출력용 프로젝트 배열에서는 제외합니다.
- 상세 링크의 `#case-1` 등은 사례가 있는 성과의 표시 순서입니다. 순서를 바꿀 때는 이미 공유한 링크가 가리키는 사례도 확인합니다.
- 기술 목록을 바꾸면 `profile.js`의 `resumeCover.techStack`도 확인합니다. `npm test`에서 인벤토리와 출력용 기술 목록이 일치하는지 검사합니다.
