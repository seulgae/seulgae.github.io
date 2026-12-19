import { useEffect } from "react";
import { Navigate, useOutletContext, useParams } from "react-router-dom";
import { findProjectBySlug } from "../data/projects";
import { findSideProjectBySlug, sideProjectInfrastructure } from "../data/sideProjects";
import JeonseProjectDetail from "../components/JeonseProjectDetail";
import AbacusProjectDetail from "../components/AbacusProjectDetail";
import SideProjectDetail from "../components/SideProjectDetail";
import ProjectDetailLayout from "../components/ProjectDetailLayout";
import NotFoundPage from "./NotFoundPage";
import { paths, sideProjectsSlug } from "../routes";
import "../styles/projectDetail.css";
import "../styles/projectReading.css";

/**
 * 프로젝트 주소에 맞는 상세 화면을 표시하고 접근할 수 없는 주소는 404 화면으로 안내합니다.
 * @see "../App.jsx"
 * @returns {import("react").ReactElement} 프로젝트 상세 또는 404 화면
 */
function ProjectDetailPage() {
  const { slug } = useParams();
  const { showSideProjects } = useOutletContext();
  const project = findProjectBySlug(slug);
  const sideProject = findSideProjectBySlug(slug);
  const isSideProjectGroup = slug === sideProjectsSlug;
  const title = showSideProjects && isSideProjectGroup ? sideProjectInfrastructure.title : project?.title;

  useEffect(() => {
    if (title) document.title = `${title} | 길태형 포트폴리오`;
  }, [title]);

  if (!showSideProjects && (sideProject || isSideProjectGroup)) {
    return <NotFoundPage message="요청한 프로젝트를 찾을 수 없습니다." />;
  }

  if (sideProject) return <Navigate to={paths.sideProjectDetail(sideProject.slug)} replace />;
  if (isSideProjectGroup) return <ProjectDetailLayout key={slug} slug={slug}><SideProjectDetail /></ProjectDetailLayout>;

  if (project?.slug === "jeonse-support-system") return <ProjectDetailLayout key={slug} slug={slug}><JeonseProjectDetail project={project} /></ProjectDetailLayout>;
  if (project?.companyId === "abacus") return <ProjectDetailLayout key={slug} slug={slug}><AbacusProjectDetail project={project} /></ProjectDetailLayout>;
  return <NotFoundPage message="요청한 프로젝트를 찾을 수 없습니다." />;
}

export default ProjectDetailPage;
