import MarkdownIt from 'markdown-it'

// html: false faz qualquer tag digitada virar texto; markdown-it também recusa links javascript:.
const md = new MarkdownIt({ html: false, linkify: true, breaks: true })
export const renderMarkdown = (text: string) => md.render(text)
