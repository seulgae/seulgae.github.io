// 학력·교육 이력의 단일 출처. 출력용 이력서가 함께 참조합니다.
//
// summary    : 과정 한 줄 요약
// curriculum : 상세 교육 내용(없으면 생략)

const education = [
  {
    id: "lgcns-ucamp",
    degree: "LG CNS U-CAMP 36기 신입 교육 프로그램",
    school: "LG CNS",
    period: "2022.09 - 2022.11",
    summary: "Full-Stack Web Development Bootcamp 과정",
    curriculum: ["JAVA(JDK 11), ORACLE(11c), React.js, Spring Boot(2.x.x)"],
    reference: {
      label: "LG CNS 협력사 상생 교육 소개",
      href: "https://www.lg.co.kr/media/release/3933",
      logo: "/portfolio-evidence/lg-cns.png",
    },
  },
  {
    id: "ezen-academy",
    degree: "빅데이터 기반 자바 개발자 과정",
    school: "EZEN ACADEMY",
    period: "2021.06 - 2022.01",
    summary: "Full-Stack Web Application Development Program",
    curriculum: [
      "JAVA(JDK11), MYSQL, HTML, CSS, JavaScript(ES6), JSP, Spring Framework",
    ],
  },
  {
    id: "hycu-bachelor",
    // 포트폴리오 Education에서는 숨기고 출력용 이력서에만 표시합니다.
    showInPortfolio: false,
    degree: "컴퓨터공학과 학사",
    school: "한양사이버대학교",
    period: "2016.03 - 2021.03",
    summary: "평점 4.05 / 4.5",
  },
];

export default education;
