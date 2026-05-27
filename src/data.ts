export type Domain = 'DP' | '树' | '图论' | '数论' | '数据结构'
export type Stage = '基础补强' | 'CSP-S 核心' | 'CF 1400-1600' | 'CF 1600-1900' | 'CF 1900-2200'
export type TopicStatus = 'not-started' | 'learning' | 'practicing' | 'review' | 'passed'
export type ResultStatus = 'AC' | 'WA' | 'TLE' | 'No idea'
export type ProblemSource = 'Codeforces' | 'AtCoder' | 'CSES' | 'Local'
export type ProblemStage = '基础题' | '模板题' | '变形题' | '综合题' | '挑战题'

export type Topic = {
  id: string
  title: string
  domain: Domain
  stage: Stage
  status: TopicStatus
  summary: string
  invariant: string
  transition: string
  complexity: string
  proof: string
  prerequisites: string[]
  next: string[]
  passEvidence: string[]
}

export type Problem = {
  id: string
  source: ProblemSource
  externalId?: string
  title: string
  url: string
  rating?: number
  sourceTags: string[]
  topicIds: string[]
  stage?: ProblemStage
  isCurated: boolean
  lastSyncedAt?: string
}

export type PracticeRecord = {
  id: string
  userId: string
  problemId: string
  problemTitle: string
  topicId: string
  result: ResultStatus
  errorType: string
  note: string
  createdAt: string
  nextReviewAt?: string
}

export type DashboardSuggestion = {
  title: string
  detail: string
  action: string
}

export type SyncSource = {
  id: 'codeforces' | 'atcoder' | 'cses' | 'local'
  name: string
  status: 'planned' | 'manual' | 'ready'
  description: string
  nextStep: string
}

export const localUser = {
  id: 'local-user',
  name: '我',
  role: 'owner' as const,
}

export const statusLabel: Record<TopicStatus, string> = {
  'not-started': '未开始',
  learning: '学习中',
  practicing: '练习中',
  review: '复盘中',
  passed: '已通过',
}

export const errorTypes = [
  '概念不清',
  '建模错误',
  '状态定义错误',
  '转移错误',
  '边界错误',
  '实现 bug',
  '复杂度错误',
  '证明不清',
  '时间压力',
]

export const domains: Domain[] = ['DP', '树', '图论', '数论', '数据结构']

export const syncSources: SyncSource[] = [
  {
    id: 'codeforces',
    name: 'Codeforces',
    status: 'planned',
    description: '优先接入官方 problemset.problems，用 sourceTags 保留平台原始标签。',
    nextStep: '后端同步任务写入 SQLite，再进入外部题库池。',
  },
  {
    id: 'atcoder',
    name: 'AtCoder Problems',
    status: 'planned',
    description: '使用 AtCoder Problems 数据源，保留 contest、task、难度和标签。',
    nextStep: '先做只读同步，再人工绑定到个人知识点。',
  },
  {
    id: 'cses',
    name: 'CSES',
    status: 'manual',
    description: '如果没有稳定官方 API，先维护精选清单或解析公开题单。',
    nextStep: '保留导入入口，避免把 CSES 写死在组件里。',
  },
  {
    id: 'local',
    name: '本地自定义',
    status: 'ready',
    description: '用于记录训练营题、课堂题、自己整理的模板题。',
    nextStep: '先支持手动录入，后续支持 JSON 导入导出。',
  },
]

export const topics: Topic[] = [
  {
    id: 'knapsack-01',
    title: '01 背包 DP',
    domain: 'DP',
    stage: 'CF 1400-1600',
    status: 'practicing',
    summary: '每个物品只能选一次，在容量限制下最大化价值。',
    invariant: 'dp[c] 表示只考虑已经处理过的物品、容量不超过 c 的最优价值。',
    transition: '倒序枚举容量，dp[c] = max(dp[c], dp[c - w[i]] + v[i])。',
    complexity: 'O(nW) 时间，O(W) 空间。',
    proof: '倒序枚举保护上一层状态，避免同一物品被重复使用。',
    prerequisites: ['数组', '滚动数组', '最大值转移'],
    next: ['完全背包', '分组背包', '树上背包'],
    passEvidence: ['能解释为什么容量要倒序', '完成 3 道代表题', '能写出一个正序枚举的反例'],
  },
  {
    id: 'interval-dp',
    title: '区间 DP',
    domain: 'DP',
    stage: 'CF 1400-1600',
    status: 'learning',
    summary: '把连续区间作为状态，通过枚举断点合并子问题。',
    invariant: 'dp[l][r] 表示区间 [l, r] 被完整解决后的最优值。',
    transition: '按区间长度递增，枚举分割点 k 合并左右子区间。',
    complexity: '常见为 O(n^3)，部分问题可进一步优化。',
    proof: '更短区间先被计算，当前区间的最优方案对应某个最后合并点。',
    prerequisites: ['二维 DP', '枚举顺序', '前缀和'],
    next: ['四边形不等式优化', '树形 DP'],
    passEvidence: ['能写清状态边界', '能说明长度枚举顺序', '完成石子合并类例题'],
  },
  {
    id: 'tree-dp',
    title: '树形 DP',
    domain: '树',
    stage: 'CF 1600-1900',
    status: 'review',
    summary: '在树上后序合并子树信息，常用于独立集、匹配、换根前置计算。',
    invariant: 'dfs(u) 返回以 u 为根的子树最优信息，父节点只消费子节点已完成的状态。',
    transition: '对每个子节点合并 dp[v]，按选、不选、保留、删除等语义转移。',
    complexity: '通常 O(n * state^2) 或更低，取决于每条边的合并代价。',
    proof: '去掉父边后各子树互不相交，后序遍历满足依赖顺序。',
    prerequisites: ['DFS', '树的存储', '状态定义'],
    next: ['换根 DP', '树上背包', '虚树'],
    passEvidence: ['能口述 dp[u][0/1] 含义', '能处理 parent 防回边', '能解释后序合并'],
  },
  {
    id: 'lca-binary-lifting',
    title: 'LCA 倍增',
    domain: '树',
    stage: 'CF 1400-1600',
    status: 'practicing',
    summary: '预处理 2 的幂级祖先，快速求两个节点最近公共祖先。',
    invariant: 'up[u][j] 表示 u 向上走 2^j 步到达的祖先。',
    transition: '先拉平深度，再从大到小尝试同时上跳。',
    complexity: 'O(n log n) 预处理，O(log n) 查询。',
    proof: '任意深度差可被二进制分解，从大到小跳保证不会越过 LCA。',
    prerequisites: ['DFS 序', '二进制拆分', '树深度'],
    next: ['树链剖分', '虚树'],
    passEvidence: ['能处理根节点初始化', '能解释 log 上界', '完成路径查询前置题'],
  },
  {
    id: 'dijkstra',
    title: 'Dijkstra 最短路',
    domain: '图论',
    stage: 'CF 1400-1600',
    status: 'practicing',
    summary: '在非负边权图中反复确定当前最短的未处理节点。',
    invariant: '节点出堆且未过期时，dist[u] 已是源点到 u 的最终最短距离。',
    transition: '用 u 松弛每条边 u -> v，若 dist[v] 变小则入堆。',
    complexity: '邻接表加堆为 O((n + m) log n)。',
    proof: '非负边权保证绕路不会让已确定的节点再次变短。',
    prerequisites: ['图建模', '优先队列', '松弛'],
    next: ['差分约束', 'Johnson', '费用流'],
    passEvidence: ['能解释过期堆元素', '能判断负权不可用', '能建无向图双向边'],
  },
  {
    id: 'scc-tarjan',
    title: '强连通分量 SCC',
    domain: '图论',
    stage: 'CF 1600-1900',
    status: 'not-started',
    summary: '把有向图中互相可达的点缩成 DAG 上的组件。',
    invariant: 'Tarjan 中 low[u] 记录 u 能回到的最早栈内祖先时间戳。',
    transition: 'DFS 后用 low 值判断组件根，并弹栈形成 SCC。',
    complexity: 'O(n + m)。',
    proof: '栈维护当前 DFS 路径中未归属的节点，low 闭合区间形成互达集合。',
    prerequisites: ['DFS 时间戳', '栈', '有向图'],
    next: ['2-SAT', '缩点 DP'],
    passEvidence: ['能区分 dfn 与 low', '能处理非连通图', '能解释缩点后无环'],
  },
  {
    id: 'modular-inverse',
    title: '模运算与逆元',
    domain: '数论',
    stage: 'CF 1400-1600',
    status: 'learning',
    summary: '在大数计数中保持数值可控，并通过逆元处理模意义下除法。',
    invariant: '每一步运算后都落在 [0, mod) 区间，等价类不变。',
    transition: '质数模下 a 的逆元可用 a^(mod-2) 计算。',
    complexity: '快速幂 O(log mod)。',
    proof: '费马小定理给出 a^(p-1)=1，因此 a^(p-2) 是 a 的乘法逆元。',
    prerequisites: ['gcd', '快速幂', '同余'],
    next: ['组合数', 'CRT', 'NTT'],
    passEvidence: ['能处理负数取模', '能判断非互质无逆元', '能避免乘法溢出'],
  },
  {
    id: 'sieve',
    title: '筛法与质数表',
    domain: '数论',
    stage: 'CF 1400-1600',
    status: 'not-started',
    summary: '通过划去合数得到质数信息，可扩展到线性筛和积性函数。',
    invariant: '每个被划去的数都有一个已经发现的质因子作为证据。',
    transition: '埃氏筛从 p*p 开始划去 p 的倍数。',
    complexity: '埃氏筛 O(n log log n)，线性筛 O(n)。',
    proof: '小于 p*p 的 p 倍数已经被更小因子处理过。',
    prerequisites: ['整除', '倍数枚举', '数组标记'],
    next: ['欧拉函数', '积性函数', '质因数分解'],
    passEvidence: ['能解释 p*p 起点', '能正确处理 1', '能写出线性筛框架'],
  },
  {
    id: 'segment-tree',
    title: '线段树',
    domain: '数据结构',
    stage: 'CF 1600-1900',
    status: 'learning',
    summary: '维护区间信息，支持区间查询、单点或区间修改。',
    invariant: '每个节点维护其负责区间的聚合值，父节点由两个子节点合并得到。',
    transition: '递归拆分查询区间，修改后沿路径向上 push up。',
    complexity: '建树 O(n)，单次查询或修改 O(log n)。',
    proof: '每次递归最多访问与目标区间边界相关的 O(log n) 层节点。',
    prerequisites: ['递归', '区间合并', '数组树'],
    next: ['懒标记', '线段树优化 DP', '主席树'],
    passEvidence: ['能写 push up', '能解释懒标记下传', '完成区间和与区间最值题'],
  },
  {
    id: 'fenwick',
    title: '树状数组',
    domain: '数据结构',
    stage: 'CF 1400-1600',
    status: 'not-started',
    summary: '用 lowbit 维护前缀聚合，适合单点修改和前缀查询。',
    invariant: 'tree[i] 维护以 i 结尾、长度为 lowbit(i) 的区间信息。',
    transition: '查询向下跳 i -= lowbit(i)，修改向上跳 i += lowbit(i)。',
    complexity: '单次修改和查询 O(log n)。',
    proof: '任意前缀都能被若干个 lowbit 区间不重不漏地拆分。',
    prerequisites: ['前缀和', '二进制', 'lowbit'],
    next: ['二维树状数组', '差分树状数组', '离线逆序对'],
    passEvidence: ['能解释 lowbit', '能写前缀查询', '能处理下标从 1 开始'],
  },
]

export const problems: Problem[] = [
  {
    id: 'atcoder-dp-d',
    source: 'AtCoder',
    externalId: 'dp_d',
    title: 'Knapsack 1',
    url: 'https://atcoder.jp/contests/dp/tasks/dp_d',
    rating: 1400,
    sourceTags: ['DP', 'Knapsack'],
    topicIds: ['knapsack-01'],
    stage: '基础题',
    isCurated: true,
  },
  {
    id: 'cses-1158',
    source: 'CSES',
    externalId: '1158',
    title: 'Book Shop',
    url: 'https://cses.fi/problemset/task/1158',
    rating: 1500,
    sourceTags: ['DP'],
    topicIds: ['knapsack-01'],
    stage: '模板题',
    isCurated: true,
  },
  {
    id: 'cses-1130',
    source: 'CSES',
    externalId: '1130',
    title: 'Tree Matching',
    url: 'https://cses.fi/problemset/task/1130',
    rating: 1700,
    sourceTags: ['Tree DP'],
    topicIds: ['tree-dp'],
    stage: '变形题',
    isCurated: true,
  },
  {
    id: 'cses-1671',
    source: 'CSES',
    externalId: '1671',
    title: 'Shortest Routes I',
    url: 'https://cses.fi/problemset/task/1671',
    rating: 1500,
    sourceTags: ['Graph', 'Dijkstra'],
    topicIds: ['dijkstra'],
    stage: '模板题',
    isCurated: true,
  },
  {
    id: 'cf-20c',
    source: 'Codeforces',
    externalId: '20C',
    title: 'Dijkstra?',
    url: 'https://codeforces.com/problemset/problem/20/C',
    rating: 1400,
    sourceTags: ['graphs', 'shortest paths'],
    topicIds: ['dijkstra'],
    stage: '基础题',
    isCurated: true,
    lastSyncedAt: '预留字段：未来由 Codeforces API 写入',
  },
  {
    id: 'local-segtree-range-sum',
    source: 'Local',
    title: '线段树区间和模板练习',
    url: '#',
    sourceTags: ['segment-tree'],
    topicIds: ['segment-tree'],
    stage: '模板题',
    isCurated: false,
  },
]

export const seedRecords: PracticeRecord[] = [
  {
    id: 'seed-1',
    userId: localUser.id,
    problemId: 'cses-1158',
    problemTitle: 'CSES 1158 Book Shop',
    topicId: 'knapsack-01',
    result: 'WA',
    errorType: '边界错误',
    note: '容量循环边界需要复查，注意 c >= weight。',
    createdAt: '2026-05-24 20:30',
    nextReviewAt: '2026-05-27',
  },
  {
    id: 'seed-2',
    userId: localUser.id,
    problemId: 'cses-1671',
    problemTitle: 'CSES 1671 Shortest Routes I',
    topicId: 'dijkstra',
    result: 'AC',
    errorType: '实现 bug',
    note: '已通过，仍要复述过期堆元素判断。',
    createdAt: '2026-05-26 21:10',
  },
]

export function getTopicById(topicId: string) {
  return topics.find((topic) => topic.id === topicId) ?? topics[0]
}

export function getProblemsByTopic(topicId: string) {
  return problems.filter((problem) => problem.topicIds.includes(topicId))
}

export function getDomainProgress(domain: Domain) {
  const domainTopics = topics.filter((topic) => topic.domain === domain)
  const passed = domainTopics.filter((topic) => topic.status === 'passed').length
  const active = domainTopics.filter((topic) => topic.status !== 'not-started').length
  return {
    total: domainTopics.length,
    passed,
    active,
    percent: domainTopics.length ? Math.round((active / domainTopics.length) * 100) : 0,
  }
}

export function getDueReviews(records: PracticeRecord[]) {
  const today = new Date('2026-05-27T00:00:00')
  return records.filter((record) => {
    if (!record.nextReviewAt) return false
    return new Date(`${record.nextReviewAt}T00:00:00`) <= today
  })
}

export function buildSuggestions(records: PracticeRecord[]): DashboardSuggestion[] {
  const due = getDueReviews(records)
  const activeTopic = topics.find((topic) => topic.status === 'learning') ?? topics.find((topic) => topic.status === 'practicing') ?? topics[0]
  const weakError = records.find((record) => record.result !== 'AC')?.errorType ?? '状态定义'
  const topicProblems = getProblemsByTopic(activeTopic.id)

  return [
    due.length
      ? {
          title: '先处理到期复盘',
          detail: `${due.length} 道题已经到复盘日，优先重做再看新内容。`,
          action: '打开复盘队列',
        }
      : {
          title: '今天可以推进主线',
          detail: `${activeTopic.title} 处于${statusLabel[activeTopic.status]}，适合继续补齐理解证据。`,
          action: '继续学习',
        },
    {
      title: '安排 1-2 道关联题',
      detail: topicProblems.length ? `从 ${topicProblems[0].source} ${topicProblems[0].title} 开始，保持小步推进。` : '当前知识点还没有精选题，后续从外部题库池补充。',
      action: '查看题单',
    },
    {
      title: '复查薄弱类型',
      detail: `最近需要盯住“${weakError}”，记录时把错因写到能复现的程度。`,
      action: '记录错题',
    },
  ]
}

export function buildReport(records: PracticeRecord[]) {
  const total = records.length
  const ac = records.filter((record) => record.result === 'AC').length
  const wa = records.filter((record) => record.result === 'WA').length
  const tle = records.filter((record) => record.result === 'TLE').length
  const noIdea = records.filter((record) => record.result === 'No idea').length
  const accuracy = total ? Math.round((ac / total) * 100) : 0

  return `# 个人算法学习报告

生成时间：2026-05-27
数据范围：当前本地记录

## 总览

- 总题数：${total}
- AC：${ac}
- WA：${wa}
- TLE：${tle}
- No idea：${noIdea}
- 正确率：${accuracy}%

## 高频错因

${records.filter((record) => record.result !== 'AC').map((record) => `- ${record.problemTitle}：${record.errorType}，${record.note || '暂无备注'}`).join('\n') || '- 暂无非 AC 记录。'}

## 下周建议

- 优先清空到期复盘队列。
- 每个学习中知识点补齐一条“能讲给学生”的解释。
- 动态题库接入前，先维护小而准的精选题单。`
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : fallback
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value))
}
