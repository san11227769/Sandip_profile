"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { PortfolioSiteCopy } from "@/lib/portfolio-defaults";
import type { getPortfolioProjects } from "@/lib/portfolio-content";

type PortfolioProject = Awaited<ReturnType<typeof getPortfolioProjects>>[number];

export function ProjectGallery({
  projects,
  copy,
}: {
  projects: PortfolioProject[];
  copy: PortfolioSiteCopy;
}) {
  const filters = [
    { value: "all", label: copy.projectFilterAll },
    { value: "Web apps", label: copy.projectFilterWeb },
    { value: "E-commerce", label: copy.projectFilterCommerce },
    { value: "Corporate", label: copy.projectFilterCorporate },
  ];
  const [activeFilter, setActiveFilter] = useState("all");
  const filteredProjects =
    activeFilter === "all"
      ? projects
      : projects.filter((project) => project.filter === activeFilter);

  return (
    <section className="section projects-section" id="projects">
      <div className="container">
        <div className="projects-heading">
          <div className="section-heading">
            <span className="eyebrow">{copy.projectsEyebrow}</span>
            <h2>{copy.projectsTitle}</h2>
            <p>{copy.projectsIntro}</p>
          </div>
          <div className="project-filters" aria-label={copy.projectFilterAriaLabel}>
            {filters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={activeFilter === value ? "filter-button active" : "filter-button"}
                aria-pressed={activeFilter === value}
                onClick={() => setActiveFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {filteredProjects.length ? (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <article className="project-card" key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="project-image"
                  aria-label={`${copy.projectCardAriaPrefix} ${project.title}`}
                >
                  <Image
                    src={project.imageUrl}
                    alt={project.imageAlt}
                    fill
                    sizes="(max-width: 760px) 100vw, (max-width: 1050px) 50vw, 33vw"
                  />
                  <span className="project-image-action">
                    <ArrowUpRight size={19} aria-hidden="true" />
                  </span>
                </Link>
                <div className="project-content">
                  <span className="project-category">{project.category}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="tag-list">
                    {project.technologies.slice(0, 4).map((technology) => (
                      <span className="tag" key={technology}>{technology}</span>
                    ))}
                  </div>
                  <div className="project-footer">
                    <span className="project-outcome">{project.results[0]}</span>
                    <Link href={`/projects/${project.slug}`} className="text-link">
                      {copy.projectCaseStudyLabel} <ExternalLink size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="project-empty-state">{copy.projectEmptyState}</p>
        )}
      </div>
    </section>
  );
}
