import type { Project } from "@/data/projects";
import { caseStudyHref, studiesFor } from "@/data/caseStudies";
import { ACCENT_TEXT } from "./accent";
import PageLink from "./PageLink";
import Eyebrow from "./Eyebrow";
import Stat from "./Stat";
import { TITLE, vars } from "./section";

export default function ProjectBlock({ project, active }: { project: Project; active: boolean }) {
  const accent = ACCENT_TEXT[project.accent];
  const width = project.variant === "mmip" ? "compact:max-w-[400px] compact:flex-[0_1_400px]" : "compact:max-w-[440px] compact:flex-[0_1_440px]";
  return (
    <article
      data-reveal
      className={`stagger relative isolate box-border w-full max-w-[560px] flex-none self-center py-1.5 compact:self-auto ${width}`}
      style={vars({ "--o": active ? 1 : 0 })}
    >
      <div aria-hidden="true" className="scrim-text" />
      <Eyebrow className={accent}>{project.eyebrow}</Eyebrow>
      <h2 id={`${project.id}-title`} className={`${TITLE} mt-1`}>{project.name}</h2>
      <p className="t-body mt-7 text-text-secondary">{project.description}</p>
      <div className="mt-10 flex gap-8">
        {project.stats.map((stat, i) => (
          <Stat key={i} value={stat.value} label={stat.label} className={accent} />
        ))}
      </div>
      <p className="t-tech mt-10 text-text-secondary">{project.tech}</p>
      <CaseLink href={caseStudyHref(project.variant) ?? project.caseStudyUrl} className={`group mt-7 inline-flex min-h-11 items-center font-display text-[16px] font-semibold ${accent}`}>
        {studiesFor(project.variant).length > 1 ? "Read the case studies" : "Read the case study"}
        <span aria-hidden="true" className="ml-1 inline-block [font-family:Outfit,sans-serif] transition-transform duration-300 ease-enter group-hover:translate-x-[5px]">→</span>
      </CaseLink>
    </article>
  );
}

/** a page of its own opens in place; a placeholder stays a plain link */
function CaseLink(props: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return props.href.startsWith("/") ? <PageLink {...props} /> : <a {...props} />;
}
