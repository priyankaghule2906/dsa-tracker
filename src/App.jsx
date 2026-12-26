import { useMemo, useState } from 'react'
import {
  Search, Plus, ChevronDown, ChevronRight, PanelLeftClose,
  LayoutDashboard, BookOpen, CheckCircle2, Circle, SlidersHorizontal,
  ArrowUpDown, MoreHorizontal, Code2, FileText, ImagePlus, Save,
  Clock3, X, Menu
} from 'lucide-react'

const initialTopics = [
  { id: 'arrays', name: 'Array & String Patterns', icon: '▦', problems: [
    { id: 1, number: 1, title: 'Two Sum', difficulty: 'Easy', tags: ['Array', 'Hash Table'], done: true, description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.' },
    { id: 2, number: 3, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', tags: ['String', 'Sliding Window'], done: false, description: 'Given a string s, find the length of the longest substring without repeating characters.' },
    { id: 3, number: 15, title: '3Sum', difficulty: 'Medium', tags: ['Array', 'Two Pointers'], done: false, description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] where the indices are distinct and the values sum to zero.' },
  ]},
  { id: 'trees', name: 'Tree DFS', icon: '⌘', problems: [
    { id: 4, number: 104, title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', tags: ['Tree', 'DFS'], done: true, description: 'Given the root of a binary tree, return its maximum depth.' },
    { id: 5, number: 98, title: 'Validate Binary Search Tree', difficulty: 'Medium', tags: ['Tree', 'DFS'], done: false, description: 'Given the root of a binary tree, determine if it is a valid binary search tree.' },
    { id: 6, number: 124, title: 'Binary Tree Maximum Path Sum', difficulty: 'Hard', tags: ['Tree', 'DFS'], done: false, description: 'A path in a binary tree is a sequence of nodes where each pair of adjacent nodes has an edge connecting them. Return the maximum path sum.' },
  ]},
  { id: 'bfs', name: 'BFS', icon: '◎', problems: [
    { id: 7, number: 102, title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', tags: ['Tree', 'BFS'], done: false, description: 'Given the root of a binary tree, return the level order traversal of its nodes values.' },
    { id: 8, number: 200, title: 'Number of Islands', difficulty: 'Medium', tags: ['Grid', 'BFS', 'DFS'], done: false, description: 'Given an m x n 2D binary grid, count the number of islands.' },
  ]},
  { id: 'graphs', name: 'Graph', icon: '◈', problems: [
    { id: 9, number: 207, title: 'Course Schedule', difficulty: 'Medium', tags: ['Graph', 'Topological Sort'], done: false, description: 'There are a total of numCourses courses. Return true if you can finish all courses.' },
  ]},
  { id: 'dp', name: 'Dynamic Programming', icon: '▤', problems: [
    { id: 10, number: 70, title: 'Climbing Stairs', difficulty: 'Easy', tags: ['DP'], done: false, description: 'You are climbing a staircase. Determine how many distinct ways you can climb to the top.' },
  ]},
]

function App() {
  const [topics, setTopics] = useState(initialTopics)
  const [activeTopic, setActiveTopic] = useState('arrays')
  const [selectedProblem, setSelectedProblem] = useState(null)
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('Notes')
  const [newTopicOpen, setNewTopicOpen] = useState(false)
  const [newTopicName, setNewTopicName] = useState('')
  const [newProblemOpen, setNewProblemOpen] = useState(false)
  const [newProblemTitle, setNewProblemTitle] = useState('')
  const [newProblemNumber, setNewProblemNumber] = useState('')

  const allProblems = topics.flatMap(topic => topic.problems.map(problem => ({ ...problem, topicId: topic.id, topicName: topic.name })))
  const completed = allProblems.filter(problem => problem.done).length
  const progress = allProblems.length ? Math.round((completed / allProblems.length) * 100) : 0
  const currentTopic = topics.find(topic => topic.id === activeTopic)
  const visibleProblems = useMemo(() => {
    const source = selectedProblem ? allProblems : (currentTopic?.problems.map(p => ({ ...p, topicId: activeTopic, topicName: currentTopic.name })) || [])
    return source.filter(problem => {
      const matchesQuery = (problem.title + ' ' + problem.number + ' ' + problem.tags.join(' ')).toLowerCase().includes(query.toLowerCase())
      const matchesDifficulty = difficulty === 'All' || problem.difficulty === difficulty
      return matchesQuery && matchesDifficulty
    })
  }, [topics, activeTopic, query, difficulty, selectedProblem])

  function toggleDone(problemId) {
    setTopics(previous => previous.map(topic => ({
      ...topic,
      problems: topic.problems.map(problem => problem.id === problemId ? { ...problem, done: !problem.done } : problem)
    })))
  }

  function addProblem(event) {
    event.preventDefault()
    if (!newProblemTitle.trim()) return
    const number = Number(newProblemNumber) || 0
    setTopics(previous => previous.map(topic => topic.id === activeTopic ? {
      ...topic,
      problems: [...topic.problems, { id: Date.now(), number, title: newProblemTitle.trim(), difficulty: 'Medium', tags: [], done: false, description: '' }]
    } : topic))
    setNewProblemTitle('')
    setNewProblemNumber('')
    setNewProblemOpen(false)
  }

  function addTopic(event) {
    event.preventDefault()
    if (!newTopicName.trim()) return
    const id = newTopicName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now()
    setTopics(previous => [...previous, { id, name: newTopicName.trim(), icon: '◇', problems: [] }])
    setActiveTopic(id)
    setSelectedProblem(null)
    setNewTopicName('')
    setNewTopicOpen(false)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar"><Menu size={18}/></button>
          <div className="brand-mark"><Code2 size={19}/></div>
          <span>DSA<span className="brand-light">Tracker</span></span>
          <span className="version-pill">PERSONAL</span>
        </div>
        <div className="topbar-right">
          <span className="sync-status"><span className="status-dot"/> Local preview</span>
          <div className="avatar">P</div>
        </div>
      </header>

      <div className="workspace">
        {sidebarOpen && <aside className="sidebar">
          <div className="sidebar-topline">
            <span className="eyebrow">WORKSPACE</span>
            <button className="icon-button subtle" onClick={() => setSidebarOpen(false)} aria-label="Collapse sidebar"><PanelLeftClose size={16}/></button>
          </div>
          <button className="nav-item active"><LayoutDashboard size={16}/> <span>Problem tracker</span></button>
          <button className="nav-item"><BookOpen size={16}/> <span>Study plan</span><span className="soon">SOON</span></button>
          <div className="sidebar-divider"/>
          <div className="section-heading"><span>TOPICS</span><button className="icon-button subtle" title="Add topic" onClick={() => setNewTopicOpen(!newTopicOpen)}><Plus size={16}/></button></div>
          {newTopicOpen && <form className="inline-add-form topic-add-form" onSubmit={addTopic}><input autoFocus value={newTopicName} onChange={e => setNewTopicName(e.target.value)} placeholder="New topic name" /><button type="submit" aria-label="Save topic"><CheckCircle2 size={15}/></button></form>}
          <div className="topic-list">
            {topics.map(topic => {
              const count = topic.problems.length
              const done = topic.problems.filter(p => p.done).length
              return <button key={topic.id} className={'topic-item ' + (activeTopic === topic.id && !selectedProblem ? 'selected' : '')} onClick={() => { setActiveTopic(topic.id); setSelectedProblem(null); setQuery('') }}>
                <span className="topic-icon">{topic.icon}</span><span className="topic-name">{topic.name}</span><span className="topic-count">{done}/{count}</span>
              </button>
            })}
          </div>
          <div className="sidebar-bottom">
            <div className="mini-progress-head"><span>OVERALL PROGRESS</span><strong>{progress}%</strong></div>
            <div className="progress-track"><div className="progress-fill" style={{width: progress + '%'}}/></div>
            <div className="progress-caption">{completed} of {allProblems.length} problems completed</div>
          </div>
        </aside>}

        <main className="main-content">
          {selectedProblem ? (
            <ProblemView problem={allProblems.find(p => p.id === selectedProblem)} onBack={() => setSelectedProblem(null)} activeTab={activeTab} setActiveTab={setActiveTab}/>
          ) : (
            <>
              <div className="page-heading">
                <div><div className="breadcrumb">MY WORKSPACE <ChevronRight size={12}/> TOPICS</div><h1>{currentTopic?.name || 'All problems'}</h1><p className="page-subtitle">Keep your practice organised. Small steps, consistent progress.</p></div>
                <button className="primary-button" onClick={() => setNewProblemOpen(!newProblemOpen)}><Plus size={16}/> Add problem</button>
              </div>
              {newProblemOpen && <form className="inline-add-form problem-add-form" onSubmit={addProblem}><input autoFocus value={newProblemTitle} onChange={e => setNewProblemTitle(e.target.value)} placeholder="Problem title" required /><input className="number-input" type="number" value={newProblemNumber} onChange={e => setNewProblemNumber(e.target.value)} placeholder="LeetCode #" /><button className="primary-button" type="submit"><Plus size={14}/> Add</button><button className="cancel-add" type="button" onClick={() => setNewProblemOpen(false)}>Cancel</button></form>}
              <div className="stats-row">
                <div className="stat-card"><div className="stat-icon blue"><BookOpen size={17}/></div><div><div className="stat-value">{allProblems.length}</div><div className="stat-label">Total problems</div></div></div>
                <div className="stat-card"><div className="stat-icon green"><CheckCircle2 size={17}/></div><div><div className="stat-value">{completed}</div><div className="stat-label">Completed</div></div></div>
                <div className="stat-card"><div className="stat-icon amber"><Clock3 size={17}/></div><div><div className="stat-value">{allProblems.length - completed}</div><div className="stat-label">Remaining</div></div></div>
                <div className="stat-card progress-stat"><div className="stat-progress"><span>{progress}%</span><small>COMPLETE</small></div><div className="stat-progress-track"><div style={{width: progress + '%'}}/></div></div>
              </div>
              <div className="list-toolbar">
                <div className="search-wrap"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search problems, tags..." /><kbd>⌘ K</kbd></div>
                <div className="toolbar-right"><div className="filter-wrap"><SlidersHorizontal size={15}/><select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option>All</option><option>Easy</option><option>Medium</option><option>Hard</option></select><ChevronDown size={13}/></div><button className="secondary-button" onClick={() => setDifficulty('All')}><ArrowUpDown size={15}/> Reset</button></div>
              </div>
              <div className="problem-table">
                <div className="table-header"><span className="col-status">STATUS</span><span className="col-problem">PROBLEM</span><span className="col-difficulty">DIFFICULTY</span><span className="col-tags">PATTERNS</span><span className="col-action"/></div>
                {visibleProblems.map(problem => <div className="problem-row" key={problem.id}>
                  <button className="status-check" onClick={() => toggleDone(problem.id)} aria-label={problem.done ? 'Mark incomplete' : 'Mark complete'}>{problem.done ? <CheckCircle2 size={18} className="checked"/> : <Circle size={18}/>}</button>
                  <button className="problem-title-cell" onClick={() => setSelectedProblem(problem.id)}><span className="problem-number">{problem.number ? problem.number + '.' : '—'}</span><span className="problem-title">{problem.title}</span><ChevronRight size={15} className="row-chevron"/></button>
                  <span className={'difficulty ' + problem.difficulty.toLowerCase()}>{problem.difficulty}</span>
                  <div className="tag-list">{problem.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
                  <button className="icon-button row-more" title="More actions"><MoreHorizontal size={17}/></button>
                </div>)}
                {visibleProblems.length === 0 && <div className="empty-state"><Search size={22}/><strong>No problems found</strong><span>Try another search or change the difficulty filter.</span></div>}
              </div>
              <div className="table-footer"><span>Showing {visibleProblems.length} of {selectedProblem ? 1 : (currentTopic?.problems.length || 0)} problems</span><span>Changes are currently stored in this preview only.</span></div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

function ProblemView({ problem, onBack, activeTab, setActiveTab }) {
  if (!problem) return <div className="empty-state"><strong>Problem not found</strong><button className="secondary-button" onClick={onBack}>Back to tracker</button></div>
  return <div className="problem-workspace">
    <div className="problem-topline"><button className="back-link" onClick={onBack}>← Back to problems</button><span className="breadcrumb">PROBLEM WORKSPACE</span></div>
    <div className="problem-detail-heading"><div><div className="problem-id-label">LEETCODE #{problem.number || '—'}</div><h1>{problem.title}</h1><div className="detail-meta"><span className={'difficulty ' + problem.difficulty.toLowerCase()}>{problem.difficulty}</span>{problem.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div></div><button className="secondary-button"><MoreHorizontal size={16}/> Actions</button></div>
    <div className="detail-grid">
      <section className="detail-panel description-panel"><div className="panel-heading"><h3>Problem description</h3><span className="panel-label">OVERVIEW</span></div><p>{problem.description || 'Add the problem description here.'}</p><div className="description-placeholder"><FileText size={17}/><span>Full statement and examples can be added in the problem notes.</span></div></section>
      <section className="detail-panel notes-panel"><div className="tabs">{['Notes', 'Java solution', 'Trace'].map(tab => <button key={tab} className={'tab ' + (activeTab === tab ? 'active' : '')} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>
        {activeTab === 'Notes' && <div className="editor-area"><div className="editor-tools"><span>MARKDOWN NOTES</span><button className="icon-button subtle" title="Add image"><ImagePlus size={16}/></button></div><textarea placeholder={'## Intuition\nWrite your approach here...\n\n## Key observations\n- \n\n## Complexity\n- Time: O(?)\n- Space: O(?)'} /><div className="editor-footer"><span>Notes editor preview</span><span><Save size={13}/> Auto-save coming next</span></div></div>}
        {activeTab === 'Java solution' && <div className="code-placeholder"><div className="code-toolbar"><span><Code2 size={14}/> JAVA</span><span>Solution workspace</span></div><pre>{'class Solution {\n    public void solve() {\n        // Add your Java solution here\n    }\n}'}</pre></div>}
        {activeTab === 'Trace' && <div className="trace-placeholder"><div className="trace-icon"><BookOpen size={20}/></div><strong>Walk through your solution</strong><p>Add an example input and trace the important variables step by step.</p><button className="secondary-button">Add trace</button></div>}
      </section>
    </div>
  </div>
}

export default App
