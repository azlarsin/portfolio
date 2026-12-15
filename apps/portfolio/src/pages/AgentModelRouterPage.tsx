import { ArrowUpRight } from 'lucide-react'
import { CaseHero } from '../components/case-study/CaseHero'
import { ModelRouterDiagram } from '../components/case-study/ModelRouterDiagram'
import { NextCase } from '../components/case-study/NextCase'
import type { PortfolioProject } from '../data'
import { useLanguage } from '../i18n/LanguageContext'
import '../styles/model-router.css'

export function AgentModelRouterPage({ project }: { project: PortfolioProject }) {
  const { language, copy } = useLanguage()
  const [design, routing] = project.chapters

  return (
    <main className="page model-case">
      <CaseHero project={project} />

      <section id={design.id} data-case-section aria-labelledby="original-tree-title">
        <h2 id="original-tree-title">{design.title}</h2>
        <p className="model-outcome">{project.impact[0]}</p>
        <ModelRouterDiagram original language={language} />
      </section>

      <section id={routing.id} data-case-section aria-labelledby="todo-flow-title">
        <h2 id="todo-flow-title">{routing.title}</h2>
        <ModelRouterDiagram language={language} />
      </section>

      {project.links?.map((link) => (
        <a className="model-source" key={link.url} href={link.url} target="_blank" rel="noreferrer">
          <small>{link.note}</small><span>{link.label} <ArrowUpRight size={14} /></span>
        </a>
      ))}
      <NextCase project={project} />
    </main>
  )
}
