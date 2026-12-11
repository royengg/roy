"use client";

import type { Project } from "@/data/portfolio";
import { getProjectSystemDesign } from "@/data/project-system-design";
import {
  ProjectArchitectureFlow,
  type ArchitectureVariant,
} from "@/components/project-architecture-flow";

const walkthroughSections = [
  { key: "high-level", title: "How it works" },
  { key: "frontend", title: "Interface and requests" },
  { key: "backend", title: "Server and data" },
] as const satisfies ReadonlyArray<{
  key: Exclude<ArchitectureVariant, "overview">;
  title: string;
}>;

export function ProjectSystemDesign({
  project,
  tabId,
}: {
  project: Project;
  tabId: string;
}) {
  const design = getProjectSystemDesign(project.slug);
  const titleId = `${tabId}-title`;

  return (
    <div className="project-system-design">
      <header className="system-design-intro">
        <h2 id={titleId}>{project.title} architecture</h2>
      </header>

      <ProjectArchitectureFlow
        design={design}
        projectTitle={project.title}
        variant="overview"
      />

      <div className="system-design-walkthrough">
        <p className="system-design-overview">{design.summary}</p>

        <div className="system-design-section-list">
          {walkthroughSections.map((section) => (
            <section className="system-design-section" key={section.key}>
              <h3>{section.title}</h3>
              <ProjectArchitectureFlow
                design={design}
                projectTitle={project.title}
                variant={section.key}
              />
              <p>{design.walkthrough[section.key]}</p>
            </section>
          ))}
        </div>

        <section className="system-design-decision-section">
          <h3>Key decisions and trade-offs</h3>
          <div className="system-design-decision-grid">
            {design.notes.map((note) => (
              <article className="system-design-decision-card" key={note.title}>
                <span>{note.kicker}</span>
                <h4>{note.title}</h4>
                <p>{note.description}</p>
                <p className="system-design-tradeoff">
                  <strong>Trade-off</strong>
                  {note.tradeoff}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="system-design-operations-section">
          <h3>Reliability and trust</h3>
          <dl className="system-design-operations-list">
            {design.operations.map((item) => (
              <div key={item.kicker}>
                <dt>
                  <span>{item.kicker}</span>
                  <strong>{item.title}</strong>
                </dt>
                <dd>{item.description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
