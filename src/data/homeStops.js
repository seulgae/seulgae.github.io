import awards from "./awards";
import education from "./education";
import licenses from "./licenses";
import { findProjectBySlug } from "./projects";
import sideProjects from "./sideProjects";

const ucampAward = awards.find(({ id }) => id === "ucamp-2022");
const ucamp = education.find(({ id }) => id === "lgcns-ucamp");
const abacusAward = awards.find(({ id }) => id === "abacus-2024");
const sqld = licenses.find(({ id }) => id === "sqld");
const engineer = licenses.find(({ id }) => id === "engineer-information-processing");

// 퇴사 후 공백기의 개인 프로젝트. 상세 화면(siteConfig.sideProjects)은 꺼져 있어도 노선도에는 GitHub 링크로 보여 줍니다.
const sideProjectEntry = (slug) => {
  const project = sideProjects.find((item) => item.slug === slug);
  const github = project.links.find(({ label }) => label === "GitHub");
  return {
    date: project.period,
    title: project.shortTitle,
    text: project.description,
    link: { label: "GitHub", href: github.href },
  };
};

const homeStops = [
  {
    id: "ucamp",
    date: "2022.09",
    title: "LG CNS U-CAMP 36기",
    text: "애버커스 협력사 교육 · Java/Spring 팀 프로젝트",
    reference: ucamp.reference,
    entries: [
      {
        date: ucampAward.date,
        title: "팀 프로젝트 최우수상",
        text: "사전 평가 시험 반 2등 · 2팀 팀장 · 팀원 4명과 협업",
        image: {
          src: "/portfolio-evidence/ucamp-excellence.jpg",
          alt: "LG CNS U-CAMP 프로젝트 최우수상 시상식에서 상을 받는 모습",
          width: 1600,
          height: 1067,
        },
      },
    ],
  },
  {
    id: "abacus",
    date: "2022.11",
    title: "애버커스 입사",
    text: "U-CAMP 수료 후 통신사업본부 빌링시스템팀 합류",
    entries: [
      {
        date: "2022–2024",
        title: "LG CNS 빌링 및 디지털 서비스 시스템 운영·개발",
        tasks: [
          "Kafka 기반 GW 연동 시스템 모니터링·장애 대응 및 로그 기반 원인 분석·조치",
          "SI 프로젝트 모듈 설계 및 백엔드 서비스 개발",
          "빌링·청구 시스템, Spring 기반 배치 및 API 개발·유지보수",
        ],
        project: findProjectBySlug("lgu-billing-gw"),
      },
      {
        date: "2024.10–2025.02",
        title: "CloudXper 플랫폼 고도화",
        text: "클라우드 저장소 대여 내역과 기업별 청구 정보를 관리하는 서비스의 백엔드 기능 개선 및 대용량 조회 최적화",
        project: findProjectBySlug("cloudxper-billing"),
      },
      {
        date: abacusAward.date,
        title: abacusAward.title,
        text: "2024년 우수사원 선정 · 2025년 1월 표창",
        image: {
          src: "/portfolio-evidence/abacus-award.jpg",
          alt: "애버커스 통신사업본부 우수사원 표창장",
          width: 700,
          height: 978,
        },
      },
    ],
  },
  {
    id: "abacus-end",
    date: "2025.05",
    title: "애버커스 퇴사",
  },
  {
    id: "sqld",
    date: sqld.date,
    title: `${sqld.title} 취득`,
    text: sqld.description,
    entries: [
      {
        date: "2025.05–2025.08",
        title: "쿼리 최적화 학습",
        text: "SQL 실행계획 분석과 인덱스 설계를 공부하며 조회 성능을 개선하는 방법을 익혔습니다.",
      },
    ],
  },
  {
    id: "microservice",
    date: "2025.09",
    title: "마이크로 서비스 입사",
    entries: [
      {
        title: "국토교통부 전세사기 피해자 지원관리시스템 운영·개발",
        tasks: [
          "시스템 요청 게시판 기반 개선 요청 분석 및 오류 대응, 기능 유지보수 및 데이터 검증 자동화 수행",
          "SVN 기반 JAR 패키징과 SFTP/SSH를 통한 운영 환경 배포",
          "서버 용량 점검 및 파일 관리, 리소스 모니터링을 통한 운영 환경 관리",
        ],
        link: { label: "대민 서비스 바로가기", href: "https://jeonse.kgeop.go.kr/" },
        project: findProjectBySlug("jeonse-support-system"),
      },
    ],
  },
  {
    id: "microservice-end",
    date: "2026.08",
    title: "마이크로 서비스 퇴사",
  },
  {
    id: "side-projects",
    date: "2026.11",
    title: "개인 프로젝트",
    text: "직접 설계·개발한 서비스를 홈 서버에 배포하고 운영해 보며 백엔드 역량을 이어 가고 있습니다.",
    entries: [sideProjectEntry("seulgae-tech-lab"), sideProjectEntry("seulgae-odyssey")],
  },
  {
    id: engineer.id,
    date: engineer.date,
    title: `${engineer.title} 취득`,
    text: engineer.description,
  },
];

export default homeStops;
