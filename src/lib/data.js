import { parse, questions, codesOf } from './parse.js'
import { BUGS, GUIDED } from './debug.js'
import python from '../content/python.txt?raw'
import java from '../content/java.txt?raw'
import sql from '../content/sql.txt?raw'
import web from '../content/web.txt?raw'
import ai from '../content/ai.txt?raw'
import nlp from '../content/nlp.txt?raw'
import dsa from '../content/dsa.txt?raw'
import os from '../content/os.txt?raw'
import node from '../content/node.txt?raw'
import data from '../content/data.txt?raw'
import stats from '../content/stats.txt?raw'
import dl from '../content/dl.txt?raw'
import cv from '../content/cv.txt?raw'
import cloud from '../content/cloud.txt?raw'
import ds from '../content/ds.txt?raw'
import nosql from '../content/nosql.txt?raw'
import ir from '../content/ir.txt?raw'
import git from '../content/git.txt?raw'
import oop from '../content/oop.txt?raw'
import rm from '../content/rm.txt?raw'
import dm from '../content/dm.txt?raw'
import adl from '../content/adl.txt?raw'
import ml from '../content/ml.txt?raw'
import lib from '../content/lib.txt?raw'
import skill from '../content/skill.txt?raw'
import glossary from '../content/glossary.txt?raw'
import interview from '../content/interview.txt?raw'
import qbank from '../content/questions.txt?raw'
import aptitude from '../content/aptitude.txt?raw'
import hr from '../content/communication.txt?raw'

export const SUBJECTS = [
  { id: 'python', name: 'Python', view: 'path', raw: python, intro: 'A great first interview language. Start here, and go in order.', goals: ['Write clean programs without looking things up', 'Explain lists, dicts, functions and OOP in your own words', 'Solve common coding-round problems and state their time complexity'] },
  { id: 'java', name: 'Java', view: 'cards', raw: java, intro: 'Java fundamentals for fresher interviews.', goals: ['Explain JDK, JRE and JVM without mixing them up', 'Read and write small Java programs', 'Compare Java OOP with Python OOP'] },
  { id: 'sql', name: 'SQL & DBMS', view: 'table', raw: sql, intro: 'Tables, keys, joins and transactions, with queries you can write by hand.', goals: ['Design tables with correct keys and relationships', 'Write joins, grouping and subqueries by hand', 'Explain normalisation, transactions and ACID with an example'] },
  { id: 'web', name: 'Web Development', view: 'groups', raw: web, intro: 'HTML and CSS up to React and FastAPI, step by step.', goals: ['Build and style a responsive page', 'Explain React state, props and hooks', 'Trace a request from a button click to the API and back'] },
  { id: 'ai', name: 'AI & Machine Learning', view: 'cards', raw: ai, intro: 'From “what is AI” to transformers, with the maths kept friendly.', goals: ['Pick the right type of learning for a problem', 'Calculate and explain precision, recall and F1', 'Describe how neural networks and LLMs work'] },
  { id: 'nlp', name: 'NLP & RAG', view: 'path', raw: nlp, intro: 'From cleaning text to building a document assistant.', goals: ['Turn text into numbers with TF-IDF and embeddings', 'Explain every RAG stage in order', 'Talk honestly about hallucinations and limits'] },
  { id: 'dsa', name: 'Data Structures & Algorithms', view: 'groups', topics: { 'Complexity': 'Big O', 'Linear structures': 'Basics', 'Binary search': 'Searching', 'Sorting algorithms': 'Sorting', 'Trees': 'Trees', 'Graph algorithms': 'Graphs', 'Dynamic programming': 'Recursion & DP', 'Coding round patterns': 'Patterns' }, raw: dsa, intro: 'The coding round. Learn the pattern first, then the code.', goals: ['Choose the right data structure', 'Trace every sort, binary search and tree by hand', 'State time and space complexity with a reason'] },
  { id: 'oop', name: 'OOP (Python & Java)', view: 'groups', raw: oop, intro: 'From “what is a class” to SOLID, design patterns and a parking lot. Every idea in Python, most of them also in Java.', goals: ['Explain the four pillars with one example', 'Say which method runs, and why', 'Design a small system with classes'] },
  { id: 'git', name: 'Git & GitHub', view: 'groups', raw: git, intro: 'From your first commit to pull requests, Actions and security. Every command was run for real, so you see the true output.', goals: ['Save, branch, merge and undo without fear', 'Solve a merge conflict step by step', 'Explain a pull request, Actions and Dependabot'] },
  { id: 'nosql', name: 'NoSQL Databases', view: 'groups', raw: nosql, intro: 'From “why not only SQL?” to MongoDB, Redis, Cassandra, graphs, CAP and sharding.', goals: ['Choose between SQL and NoSQL with a reason', 'Name the four types with one example each', 'Explain CAP, replication and sharding'] },
  { id: 'ds', name: 'Data Science', view: 'groups', raw: ds, intro: 'The whole way from a question to a decision, in small steps.', goals: ['Tell the life cycle with one example', 'Clean a messy table step by step', 'Answer a case question calmly'] },
  { id: 'ir', name: 'Information Retrieval', view: 'groups', raw: ir, intro: 'How search works: index, ranking, quality, and a mini search engine that you can build.', goals: ['Build an inverted index by hand', 'Compare TF-IDF, BM25 and semantic search', 'Measure a search with precision, recall and MRR'] },
  { id: 'os', name: 'Operating Systems', view: 'table', raw: os, intro: 'Short subject, common theory questions.', goals: ['Compare a process with a thread', 'Explain scheduling, deadlock and paging with examples', 'Connect OS ideas to code you write'] },
  { id: 'node', name: 'Node.js & Express.js', view: 'groups', raw: node, intro: 'From the event loop to JWT, with small examples.', goals: ['Explain the event loop with a small example', 'Write a protected route from memory', 'Name one security problem and its fix'] },
  { id: 'data', name: 'Data Analytics', view: 'groups', raw: data, intro: 'NumPy, Pandas, charts, Excel and Power BI, in small steps.', goals: ['Clean and summarise a table in Pandas', 'Choose the right chart for a question', 'Explain a Power BI measure and a PivotTable'] },
  { id: 'stats', name: 'Probability & Statistics', view: 'path', raw: stats, intro: 'The maths behind machine learning, in small steps.', goals: ['Choose between mean and median', 'Use Bayes with a small example', 'Explain a p-value correctly'] },
  { id: 'dl', name: 'Deep Learning', view: 'groups', raw: dl, intro: 'ANN, CNN and RNN, built with TensorFlow and PyTorch.', goals: ['Count the parameters of a network', 'Write the PyTorch training loop from memory', 'Compare TensorFlow and PyTorch fairly'] },
  { id: 'cv', name: 'Computer Vision', view: 'path', raw: cv, intro: 'OpenCV, image processing and YOLO, starting from pixels.', goals: ['Explain an image as an array', 'List the steps to count objects in a photo', 'Explain YOLO, IoU and NMS'] },
  { id: 'cloud', name: 'Cloud, MLOps & Tools', view: 'groups', raw: cloud, intro: 'AWS, Docker, Kubernetes, MLflow, Streamlit, deployment and Git.', goals: ['Compare IaaS, PaaS and SaaS', 'Explain image, container and pod', 'Describe how a web app goes live'] },
  { id: 'ml', name: 'ML Algorithms, Like You Are Five', view: 'groups', topics: { 'Start here': 'Start here', 'Predict a number': 'Numbers', 'Choose a group': 'Groups with labels', 'Many models together': 'Teams of models', 'Find groups': 'Clusters', 'Fewer columns': 'Fewer columns', 'Special ways to learn': 'Special ways', 'Choose and check': 'Which one?' }, raw: ml, intro: 'Every classic algorithm as a small story, then by hand, then in code.', goals: ['Explain each algorithm with one everyday picture', 'Calculate a small example on paper', 'Choose an algorithm and say why'] },
  { id: 'lib', name: 'Python Libraries for AI', view: 'groups', topics: { 'Overview': 'Map', 'Data': 'Data and charts', 'Machine learning': 'Machine learning', 'Deep learning': 'Deep learning and more' }, raw: lib, intro: 'Which box of tools for which job, from NumPy to PyTorch and FastAPI.', goals: ['Name the right library for a job', 'Write the five most important lines of each', 'Build a full scikit-learn pipeline'] },
  { id: 'adl', name: 'Advanced Deep Learning', view: 'groups', topics: { 'Unit 1: Training and optimization': 'Training', 'Unit 2: Computer vision': 'Vision', 'Unit 3: Large language models': 'Language models', 'Unit 4: Generative AI': 'Generative AI', 'Unit 5: RL, deployment and responsibility': 'RL, deployment, responsibility', 'Lab: ten practicals': 'Practicals' }, raw: adl, intro: 'From better training to vision, language models, generative AI and responsible AI, with ten practicals.', goals: ['Explain each topic in two easy sentences', 'Do the small calculations by hand', 'Try the practicals with your own results'] },
  { id: 'dm', name: 'Data Mining', view: 'groups', topics: { 'Basics': 'Basics', 'Preprocessing': 'Preparing data', 'Association rules': 'Association rules' }, raw: dm, intro: 'Find useful patterns in data: the steps, the cleaning and the rules, with small worked examples.', goals: ['Tell the life cycle with one example', 'Clean a dirty table with a plan', 'Do Apriori and FP-Growth by hand'] },
  { id: 'rm', name: 'Research Methodology', view: 'groups', topics: { 'Unit 1: Research basics': 'Research basics', 'Unit 2: Literature and problem': 'Finding a problem', 'Unit 3: Design and data': 'Design and data', 'Unit 4: Analysis and report': 'Analysis and report' }, raw: rm, intro: 'How to ask a good question, collect data and trust the answer. In easy words, so you can talk about it.', goals: ['Tell the research process with one example', 'Write a clear research problem', 'Calculate mean, median, mode, range and SD'] },
  { id: 'skill', name: 'Tech Skills Explained', view: 'groups', topics: { 'Devices': 'IoT', 'Programming': 'Programming', 'Data': 'Data', 'Building software': 'Building software', 'Work life': 'Work life' }, raw: skill, intro: 'IoT, C, TypeScript, Spark, security, HCI, CRM and more, plus one line for each of 134 skills.', goals: ['Say one true sentence about each skill', 'Know which skills you can prove', 'Tell similar words apart'] },
].map(s => {
  const pages = parse(s.raw, 'learn/' + s.id).map(p => ({ ...p, subject: s.id, subjectName: s.name, accent: s.id }))
  return { ...s, raw: undefined, pages }
})
const pack = (raw, prefix, accent, subjectName) => parse(raw, prefix).map(p => ({ ...p, accent, subjectName }))


export const TRACKS = [
  { id: 'software', name: 'Software development', accent: 'python', blurb: 'Python, Java, SQL, OOP, DSA, web, Node.js, and cloud.' },
  { id: 'aiml', name: 'AI and ML', accent: 'ai', blurb: 'Fundamentals, deep learning, vision, data, NLP and RAG.' },
  { id: 'hr', name: 'HR and communication', accent: 'hr', blurb: 'Build your own honest answers to the usual eight.' },
  { id: 'coding', name: 'Coding practice', accent: 'sql', blurb: 'Problems, output questions and debugging.' },
]
const ivPages = pack(interview, 'interview', 'dsa', 'Interview preparation').map(p => {
  const track = TRACKS.find(t => t.id === p.group)
  const slug = p.slug.slice(p.group.length + 1)
  return { ...p, slug, id: `interview/${p.group}/${slug}`, accent: track.accent, subjectName: track.name }
})
TRACKS.forEach(t => { t.pages = ivPages.filter(p => p.group === t.id) })
export const APTITUDE = pack(aptitude, 'aptitude', 'apt', 'Aptitude & Reasoning')
export const COMM = pack(hr, 'communication', 'hr', 'Communication & HR')

/** Question Bank topics: [name, accent]. */
export const QTOPICS = { nlp: ['NLP', 'nlp'], ml: ['Machine learning', 'ai'], dl: ['Deep learning', 'dl'], genai: ['Generative AI', 'web'], python: ['Python', 'python'], sql: ['SQL', 'sql'], git: ['Git and GitHub', 'git'], nosql: ['NoSQL', 'nosql'], ds: ['Data science', 'ds'], ir: ['Search and retrieval', 'ir'], dsa: ['DSA and OOP', 'dsa'], web: ['Web and APIs', 'node'], core: ['OS, cloud and statistics', 'cloud'], hr: ['HR', 'hr'] }
export const QROLES = [['ml', 'Machine Learning Engineer', ['nlp', 'ml', 'dl', 'genai', 'ir', 'ds', 'python', 'sql', 'nosql', 'dsa', 'git', 'core', 'hr']], ['sde', 'Software Engineer', ['python', 'dsa', 'sql', 'nosql', 'web', 'git', 'core', 'ir', 'genai', 'hr']], ['data', 'Data Analyst', ['ds', 'sql', 'nosql', 'python', 'ml', 'core', 'hr']], ['all', 'All questions', ['nlp', 'ml', 'dl', 'genai', 'ir', 'ds', 'python', 'sql', 'nosql', 'dsa', 'web', 'git', 'core', 'hr']]]
export const QUESTIONS = parse(qbank, 'questions').map(p => ({ ...p, accent: QTOPICS[p.group][1], topicName: QTOPICS[p.group][0], subjectName: 'Question Bank' }))

export const CHAPTERS = SUBJECTS.flatMap(s => s.pages)
export const ALL = [...CHAPTERS, ...ivPages, ...APTITUDE, ...COMM, ...QUESTIONS]
const byId = new Map(ALL.map(p => [p.id, p]))
export const pageById = id => byId.get(id)
/** Find a chapter from "subject:Title". */
export const chapterBy = ref => { const [id, ...t] = ref.split(':'); return subject(id).pages.find(p => p.title === t.join(':')) }
export const subject = id => SUBJECTS.find(s => s.id === id)

/** Every “Did you know?” line with its chapter. */
export const FACTS = CHAPTERS.flatMap(p => p.blocks.filter(b => b.k === 'fact').flatMap(b => b.text.split('\n').filter(Boolean).map(t => ({ t, page: p }))))

/** AI dictionary: groups of [term, meaning, example]. */
export const GLOSSARY = glossary.split(/^# /m).slice(1).map(g => { const [name, ...ls] = g.trim().split('\n'); return { name, terms: ls.filter(Boolean).map(l => l.split(' :: ').map(x => x.trim())) } })

/** Question bank for the random generator, flashcards and mock interviews. */
export const BANK = [
  ...SUBJECTS.map(s => ({ id: s.id, name: s.name, qs: s.pages.flatMap(questions) })),
  { id: 'qbank', name: 'Question Bank', qs: QUESTIONS.flatMap(p => [{ q: p.title, a: p.blocks.find(b => b.k === 'say').arg, page: p }, ...questions(p)]) },
  { id: 'hr', name: 'HR', qs: [...TRACKS[2].pages, ...COMM].flatMap(questions) },
]

/** All code worth remembering, once each, with the topic it belongs to. */
const seenCode = new Set()
export const CODES = ALL.flatMap(p => codesOf(p).map(c => ({ ...c, topic: p.subject || 'coding', key: 'code:' + c.h })))
  .filter(c => !c.guess && !['bash', 'text'].includes(c.lang) && c.text.split('\n').filter(l => l.trim()).length > 2 && !seenCode.has(c.h) && seenCode.add(c.h))
export const CODE_TOPICS = [...SUBJECTS.map(s => [s.id, s.name]), ['coding', 'Coding problems']].filter(([id]) => CODES.some(c => c.topic === id))
/** Spaced repetition: right answers come back after 1, 3, 7, 16 and 35 days. */
const GAP = [1, 1, 3, 7, 16, 35]
export const nextBox = (old, good) => { const lv = good ? Math.min(5, (old?.lv || 0) + 1) : 0, d = new Date(); d.setHours(4, 0, 0, 0); d.setDate(d.getDate() + GAP[lv]); return { lv, due: d.getTime() } }
export const dueCodes = s => CODES.filter(c => { const v = s[c.key]?.v; return v && v.due <= Date.now() })

const text = new Map(ALL.map(p => [p.id, (p.title + ' ' + p.subjectName + ' ' + p.blocks.map(b => b.arg + ' ' + b.text).join(' ')).toLowerCase()]))
const DICT = GLOSSARY.flatMap(g => g.terms.map(t => ({ id: 'dictionary', title: t[0], subjectName: 'AI Dictionary: ' + t[1], accent: 'ai' })))
const DEBUG = [...BUGS.map(b => ({ id: 'debug/' + b.id, title: 'Debug: ' + b.title, subjectName: 'Debugging round', accent: 'hr' })), ...GUIDED.map(b => ({ id: 'debug/ai/' + b.id, title: b.title, subjectName: 'AI-assisted coding', accent: 'ai' }))]
export function search(q) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return ALL.map(p => {
    const t = p.title.toLowerCase(), body = text.get(p.id)
    if (!words.every(w => body.includes(w))) return null
    const score = words.reduce((n, w) => n + (t === w ? 60 : t.startsWith(w) ? 30 : t.includes(w) ? 20 : 0) + Math.min(8, body.split(w).length), 0) + (p.subject ? 5 : 0)
    return { p, score }
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 10).map(x => x.p).concat(DICT.filter(d => words.every(w => d.title.toLowerCase().includes(w))).slice(0, 3), DEBUG.filter(d => words.every(w => (d.title + ' ' + d.subjectName).toLowerCase().includes(w))).slice(0, 4))
}

// Suggested order for "Recommended next": the interview-critical chapters first.
const PATH = ['python', 'dsa', 'sql', 'oop', 'git', 'node', 'web', 'nlp', 'ai', 'ds', 'nosql', 'ir', 'data', 'stats', 'dl', 'cv', 'cloud', 'os', 'java', 'ml', 'lib', 'dm', 'rm', 'adl', 'skill']
export function recommend(s) {
  const weak = CHAPTERS.find(p => { const z = s['quiz:' + p.id]?.v; return z && z.last / z.total < 0.6 })
  if (weak) return { page: weak, why: 'Your last quiz score here was under 60%. A quick re-read will fix it.' }
  const hard = CHAPTERS.find(p => s['hard:' + p.id]?.v && !s['done:' + p.id]?.v)
  if (hard) return { page: hard, why: 'You marked this one as difficult.' }
  for (const id of PATH) { const n = subject(id).pages.find(p => !s['done:' + p.id]?.v && p.level === 'Beginner'); if (n) return { page: n, why: 'Next beginner chapter on the interview path.' } }
  const n = CHAPTERS.find(p => !s['done:' + p.id]?.v)
  return n ? { page: n, why: 'Next unfinished chapter.' } : null
}
export const doneCount = (s, pages) => pages.filter(p => s['done:' + p.id]?.v).length
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)
