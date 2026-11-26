import resumePdf from '../../../../output/pdf/resume-public.pdf?url'
import resumePreviewPdf from '../../../../output/pdf/resume-preview.pdf?url'

export const resumeDocument = {
  download: resumePdf,
  preview: resumePreviewPdf,
  fileName: '陈成-前端技术负责人-全栈工程师-简历.pdf',
} as const
