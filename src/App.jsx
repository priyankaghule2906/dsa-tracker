import { useMemo, useState } from 'react'

const blank = []
const slug = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const uid = () => Math.random().toString(36).slice(2, 10)

export default function App() {
  const [phases, setPhases] = useState(blank)
  const [active, setActive] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(false)
  const [theme, setTheme] = useState('dark')
  const [status, setStatus] = useState('GitHub connection will be configured next')
  const [draft, setDraft] = useState({ desc: '', notes: '', code: '', trace: '', difficulty: '', done: false })
  const [imageNames, setImageNames] = useState([])

  const all = phases.flatMap(p => p.sections.flatMap(s => s.problems.map(x => ({ ...x, phaseId: p.id, sectionId: s.id, phase: p.name, section: s.name }))))
  const current = all.find(x => x.id === active)
  const completed = all.filter(x => x.done).length
  const shown = useMemo(() => all.filter(x => {
    const matches = (x.title + ' ' + x.number).toLowerCase().includes(query.toLowerCase())
    return matches && (filter === 'all' || (filter === 'done' ? x.done : !x.done))
  }), [phases, query, filter])

  function updatePhase(id, fn) { setPhases(prev => prev.map(p => p.id === id ? fn(p) : p)) }
  function updateProblem(id, fn) {
    setPhases(prev => prev.map(p => ({ ...p, sections: p.sections.map(s => ({ ...s, problems: s.problems.map(x => x.id === id ? fn(x) : x) })) })))
  }
  function addPhase() {
    const name = window.prompt('Phase name')
    if (!name?.trim()) return
    setPhases(p => [...p, { id: uid(), name: name.trim(), sections: [] }])
    setStatus('Unsaved changes — GitHub saving is the next setup step')
  }
  function addSection(phaseId) {
    const name = window.prompt('Section name')
    if (!name?.trim()) return
    updatePhase(phaseId, p => ({ ...p, sections: [...p.sections, { id: uid(), name: name.trim(), problems: [] }] }))
    setStatus('Unsaved changes — GitHub saving is the next setup step')
  }
  function addProblem(phaseId, sectionId) {
    const title = window.prompt('Problem title')
    if (!title?.trim()) return
    const number = window.prompt('LeetCode number (optional)') || ''
    setPhases(prev => prev.map(p => p.id !== phaseId ? p : ({ ...p, sections: p.sections.map(s => s.id !== sectionId ? s : ({ ...s, problems: [...s.problems, { id: uid(), title: title.trim(), number, done: false, difficulty: '' }] })) })))
    setStatus('Unsaved changes — GitHub saving is the next setup step')
  }
  function openProblem(problem) {
    setActive(problem.id)
    setDraft({ desc: problem.desc || '', notes: problem.notes || '', code: problem.code || '', trace: problem.trace || '', difficulty: problem.difficulty || '', done: !!problem.done })
    setImageNames(problem.images || [])
    location.hash = problem.id
  }
  function back() { setActive(null); location.hash = ''; }
  function saveDraft() {
    if (!current) return
    updateProblem(current.id, p => ({ ...p, ...draft, images: imageNames }))
    setStatus('Changes are in this preview only — GitHub saving is not connected yet')
  }
  function changeField(key, value) {
    setDraft(d => ({ ...d, [key]: value }))
    setStatus('Unsaved changes')
  }

  return <div className="tracker" data-theme={theme}>
    <main className={active ? 'wide' : ''}>
      <header className="top">
        <h1>DSA Prep Tracker</h1>
        <div className="actions">
          {!active && <button onClick={() => setEditing(v => !v)}>{editing ? 'Done editing' : 'Edit sections'}</button>}
          <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>Light / dark</button>
          <small role="status">{status}</small>
        </div>
      </header>

      {!active ? <section>
        <div className="summary">{completed} of {all.length} problems completed</div>
        <progress value={completed} max={all.length || 1}/>
        <div className="filters">
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search problems" aria-label="Search problems"/>
          <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter problems">
            <option value="all">All problems</option><option value="todo">Not done</option><option value="done">Done</option>
          </select>
        </div>
        {editing && <p><button onClick={addPhase}>+ Phase</button></p>}
        {phases.length === 0 && <div className="empty"><h2>Your tracker is ready</h2><p>Add a phase to start organising your DSA problems. Your reference layout will appear here as you build your sections.</p>{!editing && <button onClick={() => setEditing(true)}>Edit sections</button>}</div>}
        {phases.map(phase => {
          const phaseProblems = phase.sections.flatMap(s => s.problems)
          const phaseShown = phase.sections.some(s => s.problems.some(x => shown.some(y => y.id === x.id)))
          if ((query || filter !== 'all') && !phaseShown) return null
          return <section key={phase.id}>
            <h2>{phase.name}
              {editing && <span className="edit-tools"><button onClick={() => { const name = window.prompt('Rename phase', phase.name); if (name?.trim()) updatePhase(phase.id, p => ({ ...p, name: name.trim() })) }}>Rename</button><button onClick={() => addSection(phase.id)}>+ Section</button><button onClick={() => { if (window.confirm('Delete this phase and its problems?')) setPhases(p => p.filter(x => x.id !== phase.id)) }}>Delete</button></span>}
            </h2>
            {phase.sections.map(section => {
              const rows = section.problems.filter(x => shown.some(y => y.id === x.id))
              if ((query || filter !== 'all') && !rows.length) return null
              return <details key={section.id} open>
                <summary>{section.name}<span>{section.problems.filter(x => x.done).length}/{section.problems.length}</span></summary>
                {editing && <p className="edit-tools"><button onClick={() => addProblem(phase.id, section.id)}>+ Problem</button><button onClick={() => { const name = window.prompt('Rename section', section.name); if (name?.trim()) updatePhase(phase.id, p => ({ ...p, sections: p.sections.map(s => s.id === section.id ? { ...s, name: name.trim() } : s) })) }}>Rename section</button><button onClick={() => { if (window.confirm('Delete this section and its problems?')) updatePhase(phase.id, p => ({ ...p, sections: p.sections.filter(s => s.id !== section.id) })) }}>Delete section</button></p>}
                {rows.map(problem => <div className={'row ' + (problem.done ? 'done' : '')} key={problem.id}>
                  <input type="checkbox" checked={problem.done} aria-label={'Completed ' + problem.title} onChange={e => updateProblem(problem.id, p => ({ ...p, done: e.target.checked }))}/>
                  <a href={'#' + problem.id} onClick={e => { e.preventDefault(); openProblem({ ...problem, phase: phase.name, section: section.name }) }}>{problem.title}</a>
                  {problem.difficulty && <span className={'difficulty ' + problem.difficulty.toLowerCase()}>{problem.difficulty}</span>}
                  {editing && <button onClick={() => { if (window.confirm('Delete this problem?')) updatePhase(phase.id, p => ({ ...p, sections: p.sections.map(s => s.id === section.id ? { ...s, problems: s.problems.filter(x => x.id !== problem.id) } : s) })) }}>Delete</button>}
                </div>)}
              </details>
            })}
            {editing && phase.sections.length === 0 && <p><button onClick={() => addSection(phase.id)}>+ Add section</button></p>}
          </section>
        })}
      </section> : <section id="note">
        <p><a href="#" onClick={e => { e.preventDefault(); saveDraft(); back() }}>← All problems</a></p>
        <div className="split">
          <div className="left">
            <h1>{current?.title}</h1><small>{current?.phase} · {current?.section}</small>
            <h2>Problem</h2><textarea value={draft.desc} onChange={e => changeField('desc', e.target.value)} placeholder="Paste or type the problem description"/>
          </div>
          <div>
            <p className="metadata"><label><input type="checkbox" checked={draft.done} onChange={e => changeField('done', e.target.checked)}/> Completed</label><label>Difficulty <select value={draft.difficulty} onChange={e => changeField('difficulty', e.target.value)}><option value="">Not set</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label></p>
            <h2>Intuition and approach</h2><textarea value={draft.notes} onChange={e => changeField('notes', e.target.value)} placeholder="Write your intuition and approach here"/>
            <h2>Java solution</h2><textarea className="code" value={draft.code} onChange={e => changeField('code', e.target.value)} spellCheck="false" placeholder="Paste your Java solution here"/>
            <h2>Trace (dry run)</h2><textarea className="code" value={draft.trace} onChange={e => changeField('trace', e.target.value)} spellCheck="false" placeholder="Trace your solution step by step"/>
            <h2>Other images</h2><p><small>Image attachment support will be connected with GitHub storage in the next step.</small></p>
            <button onClick={saveDraft}>Save changes in preview</button>
          </div>
        </div>
      </section>}
    </main>
  </div>
}
