import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CasePicker from "@/components/case/CasePicker";
import CaseShell from "@/components/case/CaseShell";
import { CASE_STUDIES, PICKER_INTRO, projectFor, studiesFor, type CaseStudy } from "@/data/caseStudies";

type Params = { project: CaseStudy["project"] };

/** A picker only for projects with more than one study; the others link straight to theirs. */
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  const projects = [...new Set(CASE_STUDIES.map((s) => s.project))];
  return projects.filter((p) => studiesFor(p).length > 1).map((project) => ({ project }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { project } = await params;
  return { title: `${projectFor(project).name} — Case studies` };
}

export default async function PickerPage({ params }: { params: Promise<Params> }) {
  const { project } = await params;
  const studies = studiesFor(project);
  if (studies.length < 2) notFound();
  const p = projectFor(project);
  return (
    <CaseShell park={p.stop} accent={p.accent}>
      <CasePicker name={p.name} intro={PICKER_INTRO[project] ?? ""} back={`/#${p.id}`} studies={studies} />
    </CaseShell>
  );
}
