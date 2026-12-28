// 수상 이력의 단일 출처. 출력용 이력서가 함께 참조합니다.

const awards = [
  {
    id: "abacus-2024",
    resumeTitle: "2024년 통신사업본부 우수사원 본부장상",
    title: "(주)애버커스 통신사업본부 우수사원",
    issuer: "(주)애버커스",
    date: "2025.01",
    description: "2024년 통신사업본부 우수사원 본부장상 수상",
    links: [
      {
        label: "회사 홈페이지",
        href: "http://iabacus.co.kr/iabacus/",
      },
      {
        label: "기업정보",
        href: "https://www.jobkorea.co.kr/recruit/co_read/c/abacus",
      },
    ],
  },
  {
    id: "ucamp-2022",
    resumeTitle: "U-CAMP 36기 프로젝트 최우수상",
    title: "LG CNS UCAMP 프로젝트 최우수상",
    issuer: "LG CNS",
    date: "2022.11",
    description: "UCAMP 36기 프로젝트 최우수상 수상",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/seulgae/fmBoot",
      },
      {
        label: "프로젝트 설명",
        href: "https://github.com/seulgae/fmBoot/blob/main/PPT.pdf",
      },
      {
        label: "프로젝트 영상",
        href: "https://youtu.be/Cb8BTgsmOXY",
      },
    ],
  },
];

export default awards;
