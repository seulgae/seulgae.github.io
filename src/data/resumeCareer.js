// 이력서와 경력기술서의 공통 인쇄용 문안. 소속과 기간은 프로젝트 원본을 사용합니다.
import { findProjectBySlug } from "./projects";

const jeonseProject = findProjectBySlug("jeonse-support-system");
const cloudProject = findProjectBySlug("cloudxper-billing");

const publicService = {
  project: jeonseProject,
  title: "전세사기 피해자 지원관리시스템 개발·운영",
  tenure: "1년 1개월",
  position: "주임",
  responsibility: "Full-Stack Engineer",
  scope: "국토교통부 대민 신청 서비스 및 행정 업무 시스템",
  stack: [
    ["Java", "Spring", "eGovFrame 4.1", "JSP/JSTL", "JavaScript/jQuery", "MyBatis", "CUBRID"],
    ["Quartz", "Apache Tomcat 9", "JBoss", "Linux (Fedora)", "Apache MINA SSHD", "CodeRay"],
  ],
  tasks: [
    "대민·행정 서비스의 기능 변경 요청 대응 및 운영 오류 분석",
    "운영 서버 파일 관리, Maven을 활용한 JAR 패키징 및 SFTP/SSH 배포",
  ],
  cases: [
    {
      title: "운영 행정망 Slow Query 분석 및 인덱스 튜닝",
      points: [
        "쿼리 실행계획을 통한 순차 스캔·별도 정렬 병목 분석 및 AI 활용 튜닝 전략 수립",
        "검색 조건의 선택도 및 정렬 비용을 고려한 복합 인덱스 설계·적용",
        "**접수 목록 조회 53초 → 1초 미만으로 단축**, 월간 Slow Query 특이사항 0건",
      ],
    },
    {
      title: "CodeRay 기반 웹 보안 취약점 개선",
      points: [
        "CodeRay 검출 항목을 CWE 유형별로 분류하고 AI와 기술 자료로 조치안을 검토",
        "유형별 시큐어코딩 적용 및 Jasypt로 **이중화 WEB·WAS 4대의 계정정보 17건 암호화**",
        "SAST 4회 재검증 결과 **취약점 358건 → 4건으로 감소**",
      ],
    },
    {
      title: "대민·행정망 데이터 연계 구조 개편 및 SQL Injection 해소",
      points: [
        "MyBatis 문자열 치환(${}) 방식의 동적 SQL을 파라미터 바인딩(#{}) 기반 정적 SQL로 재설계",
        "역할 기반 AI 워크플로우와 Excel 수작업 대조를 통한 개발 환경 데이터 교차 검증",
        "9개 테이블·97개 컬럼 재설계, **SQL Injection 14건 해소** 및 연계 모니터링 특이사항 0건",
      ],
    },
    {
      title: "인프라 자원 모니터링 시스템 구축 및 운영 자동화",
      points: [
        "Quartz 배치와 SSH 원격 명령 실행을 통한 CPU·메모리·디스크 사용량 수집·시각화 기능 개발",
        "JSch 적용 과정에서 SSH 암호화 알고리즘 협상 실패 원인 분석 및 Apache MINA SSHD로 전환",
        "이중화 서버 12대 자원 정보를 4시간마다 자동 수집해 **수기 자원 점검 시간 단축**",
      ],
    },
  ],
};

const billing = {
  project: findProjectBySlug("lgu-billing-gw"),
  title: "빌링 서비스·GW 연계 시스템 개발 및 운영",
  tenure: "2년 7개월",
  position: "사원",
  responsibility: "Backend Engineer",
  scope: "LG U+ 청구 API, 과금 배치, Kafka 이벤트 연동",
  stack: [
    ["Java", "Spring Boot 2.x", "Spring Batch 4.x", "WebSquare"],
    ["MyBatis", "JPA", "Oracle", "Redis", "Kafka", "WhaTap"],
  ],
  tasks: [
    "Kafka Topic 기반 이벤트 Subscriber 로직 설계·구현 및 연동 시스템 운영",
    "Kafka 연계 시스템의 송수신 건수 일일 대조 및 데이터 정합성 점검",
    "통신 빌링 시스템 청구 도메인 비즈니스 로직 및 API 서비스 설계·개발",
  ],
  cases: [
    {
      title: "Kafka 기반 GW 연동 안정화 및 장애 대응 체계 개선",
      points: [
        "WhaTap 히트맵과 연동 로그를 대조해 오류 원인을 분류하고 데이터 보정 스크립트 정비",
        "오류를 담당 파트별로 집계해 일일 메일 보고와 재연동 검증 절차 구축",
        "담당 파트에 원천 데이터 수정·재발행을 요청해 **주간 연동 오류 약 93% 감소(70건 → 5건)에 기여**",
      ],
    },
    {
      title: "대용량 데이터 처리 및 운영 업무 자동화",
      points: [
        "Spring Batch를 활용한 CSV 파일 파싱, 요금 유형별 데이터 분류 및 DB 적재 로직 구현",
        "Tasklet을 Chunk 방식으로 전환해 청크별 커밋 및 JobPass로 실패 구간 재처리",
        "CSV 업로드 이후 **4개 요금 유형 분류·적재 자동화**, 수기 작업 및 장애 발생 시 재처리 범위 최소화",
      ],
    },
    {
      title: "데이터 인코딩 오류 개선 및 연동 검증 로직 공통화",
      points: [
        "클라이언트 화면(MS949)과 연계 DB(UTF-8) 간 문자셋 차이에 따른 바이트 길이 초과 원인 분석",
        "Java 바이트 길이 보정 함수 구현 및 GW 매핑 메타데이터 기반 동적 함수 호출 적용",
        "WhaTap으로 연동 오류 추적·검증 · **인코딩 오류 95% 감소, 신규 연동 실패율 5% 미만**",
      ],
    },
  ],
};

const cloud = {
  project: cloudProject,
  title: "CloudXper 플랫폼 고도화",
  scope: "클라우드 저장소의 기업별 청구 내역 조회 및 권한 필터링 API 개발",
  stack: [["Java", "Spring Boot 3.x", "React", "MyBatis", "MySQL", "Redis"]],
  tasks: cloudProject.summaryTasks,
  cases: [
    {
      title: "Redis 기반 로그인 권한 조회 성능 최적화",
      points: [
        "외부 OAuth API 연동에 따른 전체 권한 데이터 조회 병목 분석",
        "Redis 권한 데이터 캐싱 모듈 개발 및 Cache-Aside 패턴·TTL 12시간 적용",
        "최초 권한 데이터 적재 1분 15초, **캐시 적중 시 조회 시간 약 99% 단축(10분 이상 → 5초 이내)**",
      ],
    },
    {
      title: "청구 목록 조회 구조 개선 및 응답 성능 최적화",
      points: [
        "사용자 권한에 따른 청구 목록 조회 과정의 반복 쿼리 및 데이터 처리 병목 분석",
        "MyBatis IN 쿼리를 활용한 일괄 조회로 N+1 문제 해소 및 결과 데이터 가공 병렬화",
        "**청구 목록 조회 시간 70% 단축(10초 → 3초 이내)**, 화면 렌더링 대기 시간 개선",
      ],
    },
  ],
};

export const careerPages = [[publicService], [billing, cloud]];
