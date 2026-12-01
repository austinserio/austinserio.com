import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseShell from "@/components/case/CaseShell";
import CaseViewer, { viewerSections } from "@/components/case/CaseViewer";
import { CASE_STUDIES, caseStudyHref, findStudy, projectFor, studiesFor } from "@/data/caseStudies";

type Params = { project: string; study: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return CASE_STUDIES.map((s) => ({ project: s.project, study: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { project, study } = await params;
  const s = findStudy(project, study);
  return s ? { title: `${s.title} — ${projectFor(s.project).name} case study`, description: s.deck.replace(/\n\n/g, " ") } : {};
}

export default async function StudyPage({ params }: { params: Promise<Params> }) {
  const { project, study } = await params;
  const s = findStudy(project, study);
  if (!s) notFound();
  const p = projectFor(s.project);
  const list = studiesFor(s.project);
  // the next study, wrapping round to the first
  const next = list[(list.indexOf(s) + 1) % list.length];
  const picker = caseStudyHref(s.project);
  return (
    <CaseShell park={p.stop} accent={p.accent} sections={viewerSections(s)}>
      <CaseViewer
        study={s}
        projectName={p.name}
        total={list.length}
        next={next}
        pickerHref={list.length > 1 ? picker : null}
        walkHref={`/#${p.id}`}
      />
    </CaseShell>
  );
}
