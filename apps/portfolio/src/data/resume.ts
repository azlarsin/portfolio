import agentPdf from '../../../../output/pdf/陈成-AI-Agent应用研发工程师-简历.pdf?url'
import agentPreview from '../../../../output/pdf/chen-cheng-ai-agent-preview.pdf?url'
import previousPdf from '../../../../output/pdf/resume-public.pdf?url'
import agentResume from './agentResume.json'
import { agentResumeEn } from './translations/agentResume.en'

export const resumeDocument = {
  preview: agentPreview,
  download: agentPdf,
  fileName: {
    zh: '陈成-AI-Agent应用研发工程师-简历.pdf',
    en: 'Chen-Cheng-AI-Agent-Engineer-Resume-CN.pdf',
  },
  previous: {
    download: previousPdf,
    fileName: {
      zh: '陈成-前端技术负责人-全栈工程师-简历.pdf',
      en: 'Chen-Cheng-Frontend-Tech-Lead-Resume-CN.pdf',
    },
  },
}

export const resumeContent = { zh: agentResume, en: agentResumeEn }
