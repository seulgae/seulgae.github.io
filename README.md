# Seulgae Portfolio & Tech Blog

개인 포트폴리오 사이트(`https://seulgae.github.io`)와 마크다운 기반 기술 블로그(`https://seulgae.github.io/blog`)를 독립된 레이아웃으로 분리 운영하는 React + Vite 정적 웹 애플리케이션입니다.

- **포트폴리오 주소**: https://seulgae.github.io
  - 3개 포스터 컴포넌트(`About` · `Projects` · `Credentials`)로 조립되는 원페이지 스트림 구조 (기술 인벤토리는 About 하단)
  - 스크롤 위치에 따라 상단 헤더·모바일 하단바의 슬라이딩 커서가 해당 섹션으로 자동 이동 (Scrollspy)
  - 프로젝트 성과와 연결된 시스템 아키텍처 팝업 및 다이어그램 확대 보기
- **기술 블로그 주소**: https://seulgae.github.io/blog
  - 포트폴리오 네비게이션과 분리된 전용 헤더·푸터 레이아웃
  - 태그 필터, 본문 검색, 페이징 지원 (DB 없이 마크다운 파일 기반 운영)
  - 상세 글을 A4 PDF로 저장하는 인쇄 기능
- **출력용 이력서 주소**: https://seulgae.github.io/resume
  - `src/data/` 단일 출처 데이터를 참조하는 A4 3장 레이아웃
  - 컬러 인쇄 및 흑백 인쇄 선택 지원

## 사이드 프로젝트 표시

홈의 Projects 아래에 있는 **사이드 프로젝트** 버튼은 처음에 OFF로 표시됩니다. 누르면 프로젝트 목록과 탐색 메뉴가 나타나고, 다시 누르면 접힙니다. 개별 상세 주소는 바로 열 수 있으며, 상세에서 목록으로 돌아오거나 홈의 카드 주소를 바로 열면 해당 카드가 표시됩니다.

## 블로그 글 수정과 배포

게시글은 `src/posts/*.md`를 직접 수정합니다. 파일명이 글 주소가 되므로 기존 글의 파일명은 유지합니다.

로컬에서 `npm test`와 `npm run build`를 확인한 뒤 변경 사항을 커밋하고 `main`에 push합니다. GitHub Actions가 테스트·빌드 후 GitHub Pages에 자동 배포합니다.

## 릴리스(Release) 글 추가

릴리스(`/release`)는 블로그 글 중 **직접 겪고 다시 정리해 내 것으로 만든 글**만 모아 보여주는 화면입니다. 블로그는 그대로 두고, 글에 표시 한 줄만 붙여서 고릅니다. 화면에 들어가는 길은 푸터의 **Tech Blog** 옆에 있는 **Release** 링크입니다.

### 글 추가 (한 줄이면 끝)

1. `src/posts/`에서 올릴 글(`*.md`)을 엽니다.
2. 맨 위 `---` 사이(frontmatter)의 `category:` 아래에 `release: true` 한 줄을 넣습니다.

   ```yaml
   ---
   title: 글 제목                      # 종이에 마우스를 올리면, 미리보기·본문 제목으로 표시
   date: 2026-12-03                    # 본문 위 날짜
   createdAt: 2026-12-03T00:00:00+09:00  # 순서 기준 (최신 글이 01번 종이)
   tags: Java, Redis
   summary: 한두 문장 요약              # 오른쪽 미리보기에 그대로 표시되므로 꼭 채우기
   category: redis-cache               # 오른쪽 카테고리 목록의 분류
   release: true                       # ← 이 줄 추가
   releaseGroup: CloudXper 고도화      # ← 릴리스 분류 (프로젝트별 묶음)
   ---
   ```

3. `npm run dev`로 띄워 `http://localhost:5173/release`에서 종이가 한 장 늘었는지 확인합니다.
4. `npm test`, `npm run build` 통과 후 커밋하고 `main`에 push합니다.

### 올리기 전 확인

- `summary`가 비어 있지 않은지 (미리보기가 비어 보입니다. 테스트가 막습니다)
- `category`가 `src/lib/posts.js`의 `CATEGORY_DEFINITIONS`에 있는 id인지 (테스트가 막습니다)
- `releaseGroup`이 `src/pages/ReleasePage.jsx`의 `RELEASE_GROUP_ORDER`에 있는 이름인지 (테스트가 막습니다)
- 값은 정확히 `true`인지. `yes`, `True`, `"true"`는 포함되지 않습니다.
- 본문의 수치·사실이 포트폴리오와 같은지

### 빼기·순서·분류

- **빼기**: `release: true` 줄을 지우면 릴리스에서만 빠지고 블로그에는 그대로 남습니다.
- **순서**: 블로그 목록과 같은 최신순(`createdAt`, 없으면 `date`)입니다. 가장 최근 글이 01번 종이입니다.
- **분류**: 오른쪽 카테고리 목록은 `releaseGroup`(프로젝트별 묶음: 전세사기 지원관리시스템 · LGU+ 빌링 GW · CloudXper 고도화 · 기업 면접 준비)으로 만들어지고, `RELEASE_GROUP_ORDER` 순서로 표시됩니다. `releaseGroup`이 없으면 `category` 라벨로 묶입니다. 새 분류를 만들려면 `RELEASE_GROUP_ORDER`에 이름을 추가합니다.
- **종이 수**: 글이 늘면 종이 사이 각도가 자동으로 좁아집니다(최대 200° 안에서 펼침). 각도·크기 조정은 `src/styles/release.css` 맨 위 "자주 손볼 값"을 참고합니다.

### 관련 파일

| 파일 | 역할 |
| --- | --- |
| `src/posts/*.md` | 글 원문. `release: true`로 릴리스 대상 지정 |
| `src/lib/posts.js` | `getReleasePosts()` — `release: true` 글만 골라 최신순 반환 |
| `src/pages/ReleasePage.jsx` | 원·종이·카테고리·미리보기·본문 펼침 화면 |
| `src/styles/release.css` | 흑백 색상, 종이 위치·확대 동작, 본문 스타일 |
| `src/pages/ReleasePage.test.jsx` | 릴리스 글 선별·필수 항목·화면 동작 테스트 |

## 배포 방식

저장소의 **Settings → Pages → Build and deployment → Source**는 **GitHub Actions**로 설정합니다. 실행 설정은 [pages.yml](.github/workflows/pages.yml)에 있습니다.

```text
main에 push 또는 PR 병합
  → Node.js 22 환경 준비
  → npm ci
  → npm test
  → npm run build
  → build/ 결과물을 Pages 아티팩트로 업로드
  → GitHub Pages에 배포
```

| 실행 계기 | 테스트·빌드 | 사이트 배포 |
| --- | --- | --- |
| `main`에 push | 실행 | 성공 후 실행 |
| `main` 대상 PR 생성·업데이트 | 실행 | PR 병합 후 `main` 실행에서 배포 |
| Actions에서 수동 실행 | 실행 | 성공 후 실행 |

코드를 로컬에서 저장하거나 커밋한 뒤, GitHub의 `main`에 push해야 자동 배포가 시작됩니다. 테스트나 빌드가 실패하면 배포 작업은 진행되지 않습니다.

### 배포 결과 확인과 수동 실행

1. 저장소의 **Actions → Deploy portfolio and blog**를 엽니다.
2. 해당 커밋의 `build`와 `deploy` 작업이 모두 성공했는지 확인합니다.
3. 배포가 완료되면 [포트폴리오](https://seulgae.github.io/)와 수정한 페이지를 확인합니다.
4. 수동으로 다시 배포하려면 **Run workflow**에서 `main`을 선택해 실행합니다.

배포 인증에는 Actions가 제공하는 `GITHUB_TOKEN`과 OIDC를 사용합니다. 워크플로에 설정된 `pages: write`, `id-token: write` 권한으로 배포하며, 개인 접근 토큰을 별도로 등록할 필요는 없습니다.

### 배포 방식 변경 기록 · 2026-11-10

| 항목 | 이전 방식 | 현재 방식 |
| --- | --- | --- |
| Pages Source | Deploy from a branch | GitHub Actions |
| 배포 시작 | 로컬에서 `npm run deploy` 실행 | `main`에 push |
| 빌드 위치 | 로컬 PC | GitHub Actions 러너 |
| 배포 결과물 | `gh-pages` 브랜치에 저장 | `build/`를 아티팩트로 업로드해 배포 |
| 배포 전 검사 | 로컬에서 개별 실행 | 워크플로에서 테스트·빌드 실행 |

- 기존 배포용 `gh-pages` 브랜치를 삭제했습니다. 현재 배포는 `main`의 소스와 Actions 빌드 결과물을 사용합니다.
- 웹 글 관리 기능을 제거하고 `src/posts/*.md`를 직접 편집하는 방식으로 정리했습니다. CMS 의존성과 관리자 빌드 진입점도 제거했습니다.
- 2026-11-19: 사용하지 않던 `deploy`·`predeploy` 스크립트와 `gh-pages` 패키지를 제거했습니다. 배포할 때는 `main`에 push합니다.

## 사용 기술

- React 19 + Vite 8 + React Router DOM 6
- react-markdown + remark-gfm (블로그 렌더링)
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

## 디렉터리 구조

```text
.github/workflows/pages.yml    테스트·빌드·GitHub Pages 자동 배포
src/
  routes.js                   경로 및 포스터 섹션(About·Projects·Credentials) 정의
  data/                       콘텐츠 단일 출처(SSOT: profile, projects, education, awards, licenses)
  components/
    posters/                  원페이지 포트폴리오를 구성하는 3개 포스터 컴포넌트
      AboutPoster.jsx         인사말·일하는 방식·개발 방향·기술 인벤토리
      ProjectsPoster.jsx      프로젝트별 요약 성과와 상세 페이지 연결
      CredentialsPoster.jsx   학력·수상·자격 통합 (이미지 확대 Lightbox 및 산출물 링크 포함)
    Header.jsx / BottomNav.jsx / Footer.jsx       포트폴리오 전용 셸 (스크롤 스파이 커서)
    BlogHeader.jsx / BlogFooter.jsx               블로그 전용 독립 셸
    ArchitectureDiagrams.jsx / ProjectArchitecture.jsx / BillingArchitecture.jsx
    TechnologyInventory.jsx   About의 분야별 기술 아이콘 인벤토리
    ProjectSummaryTable.jsx   프로젝트 상세의 담당 업무·성과·사용 기술 요약 표
  pages/
    HomePage.jsx              3개 포스터 조립 엔트리
    ProjectDetailPage.jsx     프로젝트별 소개·기능·아키텍처·개선 사례
    ResumePage.jsx            A4 출력용 이력서
    BlogListPage.jsx / BlogPostPage.jsx
    ReleasePage.jsx           정리를 마친 글(release: true)만 원 위 종이로 보여주는 릴리스 화면
  posts/                      블로그 마크다운 원문 (*.md)
```
