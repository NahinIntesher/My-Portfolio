import * as data from './data';
import { projectDetails, researchDetails } from './details';
import { refreshAcademicContent, researchUpdates } from './academic-refresh';
import { researchSlugForPublication } from './research-publications';

const bundledContent = {
  academicUpdate: undefined as string | undefined,
  profile: { ...data.profile, image: '/cvimage.jpg', cvFile: '/cv.pdf', researchFile: '/research.pdf' },
  heroBio: data.heroBio,
  about: data.about,
  researchInterests: data.researchInterests,
  publications: data.publications.map(publication => {
    const slug = researchSlugForPublication(publication.id);
    const update = slug ? researchUpdates[slug] : undefined;
    return update ? { ...publication, title: update.title, abstract: update.desc,
      bibtex: publication.bibtex.replace(publication.title, update.title) } : publication;
  }),
  education: data.education,
  teaching: data.teaching,
  teachingInterests: data.teachingInterests,
  skills: data.skills,
  achievements: data.achievements,
  competitiveProgramming: data.competitiveProgramming,
  reference: data.reference,
  now: data.now,
  routes: data.routes,
  projectDetails: projectDetails.map(p => ({ ...p, demo: p.demo || '', pipelineImage: `/pipelines/${p.slug}.svg`, pipelineCaption: 'Working pipeline', gallery: [] as { image: string; caption: string }[] })),
  researchDetails: researchDetails.map(r => ({
    ...r,
    findings: researchUpdates[r.slug]?.findings ?? '',
    limits: researchUpdates[r.slug]?.limits ?? '',
    pipelineImage: `/pipelines/research-${r.slug}.svg`,
    pipelineCaption: 'Research workflow',
    gallery: [] as { image: string; caption: string }[],
  })),
};
export type PortfolioContent = typeof bundledContent;
export const defaultContent = refreshAcademicContent(bundledContent);
