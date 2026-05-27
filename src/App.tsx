import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './App.css'
import {
  buildReport,
  buildSuggestions,
  domains,
  errorTypes,
  getDomainProgress,
  getDueReviews,
  getProblemsByTopic,
  getTopicById,
  localUser,
  problems,
  readStorage,
  seedRecords,
  statusLabel,
  topics,
  writeStorage,
  type Domain,
  type PracticeRecord,
  type ResultStatus,
  type Topic,
} from './data'

type ViewKey = 'dashboard' | 'map' | 'visualize' | 'training' | 'report' | 'settings'
type TopicTab = '理解' | '模板' | '易错' | '题单' | '复盘' | '备课'

const viewLabels: Record<ViewKey, string> = {
  dashboard: '工作台',
  map: '知识地图',
  visualize: '原理演示',
  training: '训练错题',
  report: '报告',
  settings: '设置',
}

const reviewIntervals = [1, 3, 7, 21]

function App() {
  const [view, setView] = useState<ViewKey>('dashboard')
  const [domain, setDomain] = useState<Domain>('DP')
  const [selectedTopicId, setSelectedTopicId] = useState('knapsack-01')
  const [topicTab, setTopicTab] = useState<TopicTab>('理解')
  const [records, setRecords] = useState<PracticeRecord[]>(() => readStorage('coach.practice.records', seedRecords))
  const [dark, setDark] = useState(() => readStorage('coach.theme.dark', false))

  const selectedTopic = getTopicById(selectedTopicId)
  const selectedProblems = getProblemsByTopic(selectedTopicId)
  const suggestions = useMemo(() => buildSuggestions(records), [records])
  const dueReviews = useMemo(() => getDueReviews(records), [records])
  const report = useMemo(() => buildReport(records), [records])

  useEffect(() => {
    writeStorage('coach.practice.records', records)
  }, [records])

  useEffect(() => {
    writeStorage('coach.theme.dark', dark)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  function chooseTopic(topic: Topic) {
    setSelectedTopicId(topic.id)
    setDomain(topic.domain)
    setTopicTab('理解')
    setView('map')
  }

  function addRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const topicId = String(data.get('topicId'))
    const problemTitle = String(data.get('problemTitle') || '未命名题目')
    const reviewStep = Number(data.get('reviewStep') || 3)
    const nextReviewAt = new Date(Date.now() + reviewStep * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

    const record: PracticeRecord = {
      id: crypto.randomUUID(),
      userId: localUser.id,
      problemId: `manual-${Date.now()}`,
      problemTitle,
      topicId,
      result: String(data.get('result')) as ResultStatus,
      errorType: String(data.get('errorType')),
      note: String(data.get('note') || ''),
      createdAt: new Date().toLocaleString('zh-CN'),
      nextReviewAt,
    }

    setRecords((current) => [record, ...current])
    event.currentTarget.reset()
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span>Coach Tongguan</span>
          <h1>个人算法学习平台</h1>
          <p>单用户 · 可部署 · 动态题库预留</p>
        </div>

        <nav className="nav-list" aria-label="主导航">
          {(Object.keys(viewLabels) as ViewKey[]).map((key) => (
            <button key={key} className={view === key ? 'active' : ''} onClick={() => setView(key)}>
              {viewLabels[key]}
            </button>
          ))}
        </nav>

        <div className="sidebar-card">
          <span>当前主线</span>
          <strong>{selectedTopic.domain} · {selectedTopic.stage}</strong>
          <p>{selectedTopic.title}</p>
        </div>

        <label className="switch-row">
          <span>深色模式</span>
          <input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} />
        </label>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="breadcrumb">个人学习 / {viewLabels[view]}</p>
            <h2>{view === 'dashboard' ? '今天从哪里继续' : viewLabels[view]}</h2>
          </div>
          <div className="top-actions">
            <button onClick={() => setView('training')}>记录刷题</button>
            <button className="primary-button" onClick={() => setView('report')}>生成报告</button>
          </div>
        </header>

        {view === 'dashboard' && (
          <Dashboard
            records={records}
            suggestions={suggestions}
            dueCount={dueReviews.length}
            selectedTopic={selectedTopic}
            onOpenMap={() => setView('map')}
            onOpenTraining={() => setView('training')}
          />
        )}

        {view === 'map' && (
          <KnowledgeMap
            domain={domain}
            selectedTopic={selectedTopic}
            selectedProblems={selectedProblems}
            topicTab={topicTab}
            onDomainChange={setDomain}
            onChooseTopic={chooseTopic}
            onTabChange={setTopicTab}
            onOpenVisual={() => setView('visualize')}
            onOpenTraining={() => setView('training')}
          />
        )}

        {view === 'visualize' && <Visualization topic={selectedTopic} />}
        {view === 'training' && <Training records={records} onAddRecord={addRecord} />}
        {view === 'report' && <Report report={report} records={records} />}
        {view === 'settings' && <Settings />}
      </section>
    </main>
  )
}

function Dashboard({
  records,
  suggestions,
  dueCount,
  selectedTopic,
  onOpenMap,
  onOpenTraining,
}: {
  records: PracticeRecord[]
  suggestions: ReturnType<typeof buildSuggestions>
  dueCount: number
  selectedTopic: Topic
  onOpenMap: () => void
  onOpenTraining: () => void
}) {
  return (
    <section className="dashboard-grid">
      <div className="panel hero-panel">
        <p className="eyebrow">当前主线</p>
        <h3>{selectedTopic.title}</h3>
        <p>{selectedTopic.summary}</p>
        <div className="hero-actions">
          <button className="primary-button" onClick={onOpenMap}>继续学习</button>
          <button onClick={onOpenTraining}>记录今天的题</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Knowledge Map</p>
            <h3>知识地图完成情况</h3>
          </div>
        </div>
        <div className="progress-list">
          {domains.map((item) => {
            const progress = getDomainProgress(item)
            return (
              <article key={item} className="progress-row">
                <div>
                  <strong>{item}</strong>
                  <span>{progress.active}/{progress.total} 已启动，{progress.passed} 已通过</span>
                </div>
                <div className="progress-track"><span style={{ width: `${progress.percent}%` }} /></div>
              </article>
            )
          })}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Today</p>
            <h3>今日建议</h3>
          </div>
          <span className="pill">{dueCount} 到期复盘</span>
        </div>
        <div className="suggestion-list">
          {suggestions.map((item) => (
            <article key={item.title} className="suggestion-item">
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
              <span>{item.action}</span>
            </article>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Review</p>
            <h3>最近记录</h3>
          </div>
        </div>
        <div className="record-list compact">
          {records.slice(0, 5).map((record) => (
            <article key={record.id} className="record-item">
              <strong>{record.problemTitle}</strong>
              <span>{record.result} · {record.errorType} · {record.createdAt}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function KnowledgeMap({
  domain,
  selectedTopic,
  selectedProblems,
  topicTab,
  onDomainChange,
  onChooseTopic,
  onTabChange,
  onOpenVisual,
  onOpenTraining,
}: {
  domain: Domain
  selectedTopic: Topic
  selectedProblems: typeof problems
  topicTab: TopicTab
  onDomainChange: (domain: Domain) => void
  onChooseTopic: (topic: Topic) => void
  onTabChange: (tab: TopicTab) => void
  onOpenVisual: () => void
  onOpenTraining: () => void
}) {
  const domainTopics = topics.filter((topic) => topic.domain === domain)

  return (
    <section className="map-layout">
      <div className="panel map-panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Domain</p>
            <h3>知识地图</h3>
          </div>
          <select value={domain} onChange={(event) => onDomainChange(event.target.value as Domain)}>
            {domains.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="topic-list">
          {domainTopics.map((topic) => (
            <button key={topic.id} className={topic.id === selectedTopic.id ? 'topic-card active' : 'topic-card'} onClick={() => onChooseTopic(topic)}>
              <span>{topic.stage}</span>
              <strong>{topic.title}</strong>
              <small>{statusLabel[topic.status]}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="panel detail-panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">{selectedTopic.domain} · {selectedTopic.stage}</p>
            <h3>{selectedTopic.title}</h3>
          </div>
          <span className="pill">{statusLabel[selectedTopic.status]}</span>
        </div>

        <div className="tabs">
          {(['理解', '模板', '易错', '题单', '复盘', '备课'] as TopicTab[]).map((tab) => (
            <button key={tab} className={topicTab === tab ? 'active' : ''} onClick={() => onTabChange(tab)}>{tab}</button>
          ))}
        </div>

        <TopicTabContent topic={selectedTopic} problems={selectedProblems} tab={topicTab} />

        <div className="detail-actions">
          <button className="primary-button" onClick={onOpenVisual}>打开深度演示</button>
          <button onClick={onOpenTraining}>记录关联练习</button>
        </div>
      </div>
    </section>
  )
}

function TopicTabContent({ topic, problems: topicProblems, tab }: { topic: Topic; problems: typeof problems; tab: TopicTab }) {
  if (tab === '理解') {
    return (
      <div className="info-grid">
        <InfoBlock title="适用场景" text={topic.summary} />
        <InfoBlock title="核心不变量" text={topic.invariant} />
        <InfoBlock title="状态与转移" text={topic.transition} />
        <InfoBlock title="复杂度" text={topic.complexity} />
        <InfoBlock title="证明要点" text={topic.proof} />
      </div>
    )
  }

  if (tab === '模板') {
    return (
      <pre className="code-box">{`// ${topic.title} 模板占位
// 第一版先保留模板区域，后续把 C++ / Python 拆成双栏。
// 目标：模板必须说明适用条件、边界和复杂度。`}</pre>
    )
  }

  if (tab === '易错') {
    return <Checklist items={topic.passEvidence} prefix="通关证据" />
  }

  if (tab === '题单') {
    return (
      <div className="problem-list">
        {topicProblems.map((problem) => (
          <a key={problem.id} href={problem.url} target="_blank">
            <span>{problem.source} · {problem.stage ?? '未分层'} · {problem.rating ?? '无 rating'}</span>
            <strong>{problem.title}</strong>
            <small>外部标签：{problem.sourceTags.join(' / ')}</small>
          </a>
        ))}
      </div>
    )
  }

  if (tab === '复盘') {
    return <Checklist items={['写清什么时候用', '补一条反例', '记录一道错题的重做结论']} prefix="复盘清单" />
  }

  return <Checklist items={['10 分钟讲解稿', '1 个课堂例子', '2 个学生常见误区', '板书结构']} prefix="备课产物" />
}

function Visualization({ topic }: { topic: Topic }) {
  return (
    <section className="panel visual-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Deep Visualization</p>
          <h3>{topic.title} 深度演示</h3>
        </div>
        <span className="pill">浏览器端演示</span>
      </div>
      <div className="visual-grid">
        <div className="state-board">
          <div className="state-row active"><span>状态定义</span><strong>{topic.invariant}</strong></div>
          <div className="state-row"><span>转移来源</span><strong>{topic.transition}</strong></div>
          <div className="state-row"><span>反例检查</span><strong>后续演示会把错误做法与正确做法并排展示。</strong></div>
        </div>
        <div className="demo-placeholder">
          <span>Step 1</span>
          <strong>这里将承载比学生端更细的状态拆解</strong>
          <p>第一版先建立页面框架，后续按 01 背包、Dijkstra、树形 DP 逐个补完整交互。</p>
        </div>
      </div>
    </section>
  )
}

function Training({ records, onAddRecord }: { records: PracticeRecord[]; onAddRecord: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <section className="training-grid">
      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Record</p>
            <h3>刷题记录</h3>
          </div>
        </div>
        <form className="record-form" onSubmit={onAddRecord}>
          <label>题目<input name="problemTitle" placeholder="例如 CSES 1158 Book Shop" required /></label>
          <label>知识点<select name="topicId">{topics.map((topic) => <option value={topic.id} key={topic.id}>{topic.title}</option>)}</select></label>
          <label>结果<select name="result" defaultValue="AC"><option>AC</option><option>WA</option><option>TLE</option><option>No idea</option></select></label>
          <label>错因<select name="errorType" defaultValue="实现 bug">{errorTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>复盘间隔<select name="reviewStep" defaultValue="3">{reviewIntervals.map((item) => <option value={item} key={item}>{item} 天后</option>)}</select></label>
          <label>备注<textarea name="note" placeholder="卡住的位置、反例、下次重做提醒" /></label>
          <button className="primary-button" type="submit">保存记录</button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Queue</p>
            <h3>错题与复盘队列</h3>
          </div>
        </div>
        <div className="record-list">
          {records.map((record) => (
            <article key={record.id} className="record-item">
              <strong>{record.problemTitle}</strong>
              <span>{record.result} · {getTopicById(record.topicId).title} · {record.errorType}</span>
              <p>{record.note || '暂无备注'}{record.nextReviewAt ? `；下次复盘：${record.nextReviewAt}` : ''}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Report({ report, records }: { report: string; records: PracticeRecord[] }) {
  return (
    <section className="report-layout">
      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Markdown</p>
            <h3>阶段报告</h3>
          </div>
          <button onClick={() => navigator.clipboard.writeText(report)}>复制报告</button>
        </div>
        <pre className="report-box">{report}</pre>
      </div>
      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Stats</p>
            <h3>结果统计</h3>
          </div>
        </div>
        <div className="metric-grid">
          <Metric label="总题数" value={records.length} />
          <Metric label="AC" value={records.filter((item) => item.result === 'AC').length} />
          <Metric label="WA" value={records.filter((item) => item.result === 'WA').length} />
          <Metric label="复盘中" value={records.filter((item) => item.nextReviewAt).length} />
        </div>
      </div>
    </section>
  )
}

function Settings() {
  return (
    <section className="settings-grid">
      <div className="panel">
        <p className="eyebrow">Access</p>
        <h3>单用户部署预留</h3>
        <p>本地开发默认免登录；服务器部署时启用个人密码入口。当前前端已经按 `local-user` 组织数据，后续可迁移到后端鉴权。</p>
      </div>
      <div className="panel">
        <p className="eyebrow">Problem Sync</p>
        <h3>动态题库预留</h3>
        <div className="sync-list">
          <button disabled>同步 Codeforces</button>
          <button disabled>同步 AtCoder Problems</button>
          <button disabled>导入 CSES 题单</button>
        </div>
        <p>第一版保留外部题库池与我的精选题单结构，后续接入同步服务和 SQLite 后端。</p>
      </div>
      <div className="panel">
        <p className="eyebrow">Storage</p>
        <h3>数据模式</h3>
        <div className="mode-row"><strong>local</strong><span>浏览器本地存储，当前启用</span></div>
        <div className="mode-row muted"><strong>server</strong><span>后端 API + SQLite，后续启用</span></div>
      </div>
    </section>
  )
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return <article className="info-block"><strong>{title}</strong><p>{text}</p></article>
}

function Checklist({ prefix, items }: { prefix: string; items: string[] }) {
  return (
    <div className="check-list">
      {items.map((item) => (
        <label key={item}><input type="checkbox" /> <span>{prefix}：{item}</span></label>
      ))}
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return <article className="metric"><span>{label}</span><strong>{value}</strong></article>
}

export default App
