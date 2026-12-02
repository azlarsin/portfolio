import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { AppLink } from '../components/common/AppLink'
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
      <header className="model-intro">
        <AppLink className="case-breadcrumb" to="/#selected-work">
          <ArrowLeft size={15} />{copy.navigation.selectedWork}
        </AppLink>
        <p className="model-byline">{project.period} · {project.status}</p>
        <h1>{project.title}</h1>
        <p className="model-outcome">{project.impact[0]}</p>
      </header>

      <section id={design.id} data-case-section aria-labelledby="original-tree-title">
        <h2 id="original-tree-title">{design.title}</h2>
        <ModelRouterDiagram original language={language} />
      </section>

      <section id={routing.id} data-case-section aria-labelledby="todo-flow-title">
        <h2 id="todo-flow-title">{routing.title}</h2>
        <p className="model-caption">{project.thesis}</p>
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
