import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";
import { getPortfolioProject, getSiteCopy } from "@/lib/portfolio-content";

export const dynamic = "force-dynamic";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, copy] = await Promise.all([getPortfolioProject(slug), getSiteCopy()]);

  return {
    title: project
      ? `${project.title} | ${copy.projectMetaSuffix}`
      : `Project not found | ${copy.projectMetaSuffix}`,
    description: project?.summary,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, copy] = await Promise.all([getPortfolioProject(slug), getSiteCopy()]);

  if (!project) notFound();

  return (
    <main className="case-study-page">
      <div className="container case-study-container">
        <Link href="/#projects" className="back-link">
          <ArrowLeft size={17} aria-hidden="true" />
          {copy.caseStudyBackLabel}
        </Link>
        <div className="case-study-heading">
          <span className="eyebrow">{project.category}</span>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
        </div>
        <div className="case-study-image">
          <Image
            src={project.imageUrl}
            alt={project.imageAlt}
            fill
            priority
            sizes="(max-width: 760px) 100vw, 1120px"
          />
        </div>
        <div className="case-study-grid">
          <section className="case-study-copy">
            <span className="eyebrow">{copy.caseStudyChallengeLabel}</span>
            <h2>{copy.caseStudyChallengeTitle}</h2>
            <p>{project.problem}</p>
            <span className="eyebrow">{copy.caseStudySolutionLabel}</span>
            <h2>{copy.caseStudySolutionTitle}</h2>
            <p>{project.solution}</p>
          </section>
          <aside className="case-study-outcome">
            <span className="eyebrow">{copy.caseStudyOutcomesLabel}</span>
            <h2>{copy.caseStudyOutcomesTitle}</h2>
            <ul>
              {project.results.map((result) => (
                <li key={result}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  {result}
                </li>
              ))}
            </ul>
            <span className="eyebrow">{copy.caseStudyTechnologyLabel}</span>
            <div className="tag-list">
              {project.technologies.map((technology) => (
                <span className="tag" key={technology}>
                  {technology}
                </span>
              ))}
            </div>
          </aside>
        </div>
        <Link href="/#contact" className="button button-primary case-study-cta">
          {copy.caseStudyCtaLabel}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
