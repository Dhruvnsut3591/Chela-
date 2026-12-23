import { useEffect, useState } from 'react'
import { addPdf, listPdfs, removePdf } from '../data/files.js'
import { setState, useStore } from '../data/store.js'
import { GrowBox } from '../ui/GrowBox.jsx'
import { Icon } from '../ui/Icon.jsx'
import { Sheet } from '../ui/Sheet.jsx'

// The panels where you keep your real study material, with the short name on the button.
export const STUDY_TOOLS = {
  syllabus: { short: 'Syllabus', title: 'Your syllabus' },
  pdfs: { short: 'Add PDF', title: 'Your PDFs' },
  pyqs: { short: 'PYQs', title: 'Your PYQs' },
}
const NEEDS = {
  'syllabus-units': ['syllabus'],
  'pdf-upload': ['pdfs'],
  'pyq-analysis': ['pyqs'],
  'revision-plan': ['syllabus'],
  'simple-explainer': [],
}
// Which panels a Study chat needs. A general chat gets all three.
export const toolsFor = (skill) => NEEDS[skill] || Object.keys(STUDY_TOOLS)

const useStudy = () => [
  useStore((s) => s.study),
  (values) => setState((s) => ({ study: { ...s.study, ...values } })),
]

function Syllabus() {
  const [study, change] = useStudy()
  return (
    <>
      <label>
        Subject
        <input
          value={study.subject}
          onChange={(e) => change({ subject: e.target.value })}
          placeholder="Your subject"
          autoComplete="off"
          maxLength={60}
        />
      </label>
      <label>
        Units, one on each line
        <GrowBox
          rows={5}
          value={study.units}
          onChange={(e) => change({ units: e.target.value })}
          placeholder={'Unit 1\nUnit 2'}
        />
      </label>
      <p className="note">Copy these from your real syllabus. I use your words and never make up topics.</p>
    </>
  )
}

const sizeText = (bytes) => (bytes < 1e6 ? `${Math.ceil(bytes / 1e3)} KB` : `${(bytes / 1e6).toFixed(1)} MB`)

function Pdfs() {
  const [files, setFiles] = useState([])
  const [problem, setProblem] = useState('')
  const refresh = () =>
    listPdfs().then(setFiles, () => setProblem('This phone would not open its file storage.'))
  useEffect(() => void refresh(), [])

  async function add(e) {
    const chosen = [...e.target.files]
    e.target.value = ''
    setProblem('')
    try {
      for (const file of chosen) {
        if (file.type !== 'application/pdf') setProblem(`${file.name} is not a PDF.`)
        else await addPdf(file)
      }
    } catch {
      setProblem('That file did not fit on this phone.')
    }
    refresh()
  }

  return (
    <>
      <label className="big plain wide pick">
        Choose a PDF
        <input type="file" accept="application/pdf" multiple onChange={add} />
      </label>
      {problem && <p role="alert">{problem}</p>}
      {files.length > 0 && (
        <ul className="files">
          {files.map((f) => (
            <li key={f.id}>
              <span>
                {f.name}
                <small>{sizeText(f.size)}</small>
              </span>
              <button
                className="round"
                aria-label={`Remove ${f.name}`}
                onClick={() => removePdf(f.id).then(refresh, refresh)}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="note">
        PDFs stay on this phone. I can keep them now, and read them once the real AI is connected.
      </p>
    </>
  )
}

function Pyqs() {
  const [study, change] = useStudy()
  const count = study.pyqs.split('\n').filter((q) => q.trim()).length
  return (
    <>
      <label>
        Past questions, one on each line
        <GrowBox
          rows={7}
          value={study.pyqs}
          onChange={(e) => change({ pyqs: e.target.value })}
          placeholder="Paste your real questions here"
        />
      </label>
      <p className="note">
        {count ? `${count} question${count > 1 ? 's' : ''} saved. ` : ''}I will find the topics that repeat
        once the real AI is connected. I never make up questions.
      </p>
    </>
  )
}

const BODY = { syllabus: Syllabus, pdfs: Pdfs, pyqs: Pyqs }

export function StudySheet({ tool, onClose }) {
  const Body = BODY[tool]
  return (
    <Sheet title={STUDY_TOOLS[tool].title} onClose={onClose}>
      <Body />
      <button className="big main wide" onClick={onClose}>
        Close
      </button>
    </Sheet>
  )
}
