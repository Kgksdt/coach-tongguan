import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Domain = 'DP' | 'Tree' | 'Graph' | 'Math'
type RatingBand = '1400-1600' | '1600-1900' | '1900-2200'
type TopicStatus = 'not-started' | 'learning' | 'practicing' | 'review' | 'passed'
type DemoKind = 'knapsack' | 'dijkstra' | 'tree-dp'
type ViewKey = 'learn' | 'visualize' | 'practice' | 'report'
type ResultStatus = 'AC' | 'WA' | 'TLE' | 'No idea'

type Topic = {
  id: string
  title: string
  domain: Domain
  band: RatingBand
  status: TopicStatus
  summary: string
  invariant: string
  transition: string
  complexity: string
  proof: string
  prerequisites: string[]
  next: string[]
  mistakes: string[]
  script: string
  demo: DemoKind
  cpp: string
  python: string
}

type Problem = {
  source: string
  id: string
  title: string
  rating: number
  tags: string[]
  topicId: string
  stage: string
  url: string
}

type PracticeRecord = {
  id: string
  problem: string
  topicId: string
  result: ResultStatus
  errorType: string
  note: string
  createdAt: string
}

const domains: Domain[] = ['DP', 'Tree', 'Graph', 'Math']
const bands: RatingBand[] = ['1400-1600', '1600-1900', '1900-2200']

const statusLabel: Record<TopicStatus, string> = {
  'not-started': '未开始',
  learning: '学习中',
  practicing: '练习中',
  review: '复盘中',
  passed: '已通关',
}

const topics: Topic[] = [
  {
    id: 'knapsack',
    title: '01 背包 DP',
    domain: 'DP',
    band: '1400-1600',
    status: 'practicing',
    summary: '每个物品只能选一次，目标是在容量约束下最大化价值。',
    invariant: 'dp[c] 始终表示只考虑已处理物品、容量不超过 c 的最优价值。',
    transition: '倒序枚举容量，dp[c] = max(dp[c], dp[c - w[i]] + v[i])。',
    complexity: 'O(nW) 时间，O(W) 空间。',
    proof: '第 i 个物品只有选与不选两种状态，倒序保证同一物品不会被重复使用。',
    prerequisites: ['数组', '最大值转移', '滚动数组'],
    next: ['完全背包', '分组背包', '树形背包'],
    mistakes: ['容量正序枚举导致重复选物品', '忘记初始化不可达状态', '价值和重量数组下标错位'],
    script: '先让学生用二维表理解“考虑前 i 个物品”，再把 i 维压掉，强调倒序循环保护旧状态。',
    demo: 'knapsack',
    cpp: `for (int i = 0; i < n; ++i) {
  for (int c = W; c >= w[i]; --c) {
    dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
  }
}`,
    python: `for weight, value in items:
    for c in range(capacity, weight - 1, -1):
        dp[c] = max(dp[c], dp[c - weight] + value)`,
  },
  {
    id: 'interval-dp',
    title: '区间 DP',
    domain: 'DP',
    band: '1400-1600',
    status: 'learning',
    summary: '把连续区间作为状态，通过枚举断点合并子问题。',
    invariant: 'dp[l][r] 表示区间 [l, r] 已完全解决后的最优值。',
    transition: '按长度递增枚举区间，再枚举分割点 k 合并左右区间。',
    complexity: '常见为 O(n^3)，部分问题可优化。',
    proof: '长度更短的子区间先被计算，当前区间的每个最优方案都可对应一个最后合并点。',
    prerequisites: ['二维 DP', '枚举顺序', '前缀和'],
    next: ['四边形不等式优化', '树形 DP'],
    mistakes: ['区间长度顺序写反', '左右端点边界不统一', '代价函数漏加整体贡献'],
    script: '用石子合并讲解最后一次合并发生在哪里，让学生先画出长度为 2、3 的区间。',
    demo: 'knapsack',
    cpp: `for (int len = 2; len <= n; ++len) {
  for (int l = 1; l + len - 1 <= n; ++l) {
    int r = l + len - 1;
    for (int k = l; k < r; ++k) {
      dp[l][r] = min(dp[l][r], dp[l][k] + dp[k + 1][r] + cost(l, r));
    }
  }
}`,
    python: `for length in range(2, n + 1):
    for l in range(n - length + 1):
        r = l + length - 1
        for k in range(l, r):
            dp[l][r] = min(dp[l][r], dp[l][k] + dp[k + 1][r] + cost(l, r))`,
  },
  {
    id: 'tree-dp',
    title: '树形 DP',
    domain: 'Tree',
    band: '1600-1900',
    status: 'review',
    summary: '在树上后序合并子树信息，常用于独立集、匹配、换根前置计算。',
    invariant: 'dfs(u) 返回以 u 为根的子树最优值，父节点只消费子节点已完成的状态。',
    transition: '对每个子节点 v 合并 dp[v]，按选/不选、保留/删除等语义转移。',
    complexity: 'O(n * state^2) 或更低，取决于每条边的合并代价。',
    proof: '树去掉父边后子树互不相交，子问题独立，后序遍历满足依赖顺序。',
    prerequisites: ['DFS', '树的存储', '状态定义'],
    next: ['换根 DP', '树上背包', '虚树'],
    mistakes: ['父子方向混淆', '没有跳过 parent', '状态含义随节点变化'],
    script: '强调“父亲等孩子交卷”，先让学生说出 dp[u][0/1] 的口语含义，再写转移。',
    demo: 'tree-dp',
    cpp: `void dfs(int u, int p) {
  dp[u][0] = 0;
  dp[u][1] = weight[u];
  for (int v : g[u]) if (v != p) {
    dfs(v, u);
    dp[u][0] += max(dp[v][0], dp[v][1]);
    dp[u][1] += dp[v][0];
  }
}`,
    python: `def dfs(u, parent):
    dp0, dp1 = 0, weight[u]
    for v in graph[u]:
        if v == parent:
            continue
        child0, child1 = dfs(v, u)
        dp0 += max(child0, child1)
        dp1 += child0
    return dp0, dp1`,
  },
  {
    id: 'lca',
    title: 'LCA 倍增',
    domain: 'Tree',
    band: '1400-1600',
    status: 'practicing',
    summary: '预处理 2 的幂级祖先，快速求两点最近公共祖先。',
    invariant: 'up[u][j] 表示 u 向上跳 2^j 步到达的祖先。',
    transition: '先拉平深度，再从大到小尝试同时上跳。',
    complexity: 'O(n log n) 预处理，O(log n) 查询。',
    proof: '任意深度差可被二进制分解；从大到小跳保证不会越过 LCA。',
    prerequisites: ['DFS 序', '二进制拆分', '树深度'],
    next: ['树链剖分', '虚树'],
    mistakes: ['up 根节点初始化不稳', 'log 上界不足', '先后跳跃顺序颠倒'],
    script: '把“电梯按钮”作为类比，先按大楼层差补齐高度，再一起上楼。',
    demo: 'tree-dp',
    cpp: `for (int j = LOG - 1; j >= 0; --j) {
  if (depth[up[u][j]] >= depth[v]) u = up[u][j];
}`,
    python: `for j in range(LOG - 1, -1, -1):
    if depth[up[u][j]] >= depth[v]:
        u = up[u][j]`,
  },
  {
    id: 'dijkstra',
    title: 'Dijkstra 最短路',
    domain: 'Graph',
    band: '1400-1600',
    status: 'practicing',
    summary: '在非负边权图中反复确定当前最短的未处理节点。',
    invariant: '节点出堆并未过期时，dist[u] 已经是源点到 u 的最终最短距离。',
    transition: '用 u 松弛每条边 u -> v，若 dist[v] 变小则入堆。',
    complexity: '邻接表加堆为 O((n + m) log n)。',
    proof: '非负边权保证任何绕路都不会让已最小的出堆节点再次变短。',
    prerequisites: ['图建模', '优先队列', '松弛'],
    next: ['差分约束', 'Johnson', '费用流'],
    mistakes: ['负权边误用 Dijkstra', '不判断过期堆元素', '无向边忘记加双向'],
    script: '让学生盯住“已经确定”的含义，区分候选距离与最终距离。',
    demo: 'dijkstra',
    cpp: `priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
dist[s] = 0;
pq.push({0, s});
while (!pq.empty()) {
  auto [d, u] = pq.top(); pq.pop();
  if (d != dist[u]) continue;
  for (auto [v, w] : g[u]) if (dist[v] > d + w) {
    dist[v] = d + w;
    pq.push({dist[v], v});
  }
}`,
    python: `heap = [(0, source)]
dist[source] = 0
while heap:
    d, u = heappop(heap)
    if d != dist[u]:
        continue
    for v, w in graph[u]:
        if dist[v] > d + w:
            dist[v] = d + w
            heappush(heap, (dist[v], v))`,
  },
  {
    id: 'scc',
    title: '强连通分量 SCC',
    domain: 'Graph',
    band: '1600-1900',
    status: 'not-started',
    summary: '把有向图中互相可达的点缩成 DAG 上的组件。',
    invariant: 'Tarjan 中 low[u] 记录 u 能回到的最早栈内祖先时间戳。',
    transition: 'DFS 后用 low 值判断组件根，并弹栈形成 SCC。',
    complexity: 'O(n + m)。',
    proof: '栈维护当前 DFS 路径中未归属的节点，low 相同的闭合区间构成互达集合。',
    prerequisites: ['DFS 时间戳', '栈', '有向图'],
    next: ['2-SAT', '缩点 DP'],
    mistakes: ['把已出栈点也用于更新 low', '漏处理非连通图', '组件编号方向弄反'],
    script: '把 SCC 讲成“互相能到达的城市联盟”，缩点后城市联盟之间不可能成环。',
    demo: 'dijkstra',
    cpp: `void tarjan(int u) {
  dfn[u] = low[u] = ++timer;
  st.push(u); in[u] = true;
  for (int v : g[u]) {
    if (!dfn[v]) tarjan(v), low[u] = min(low[u], low[v]);
    else if (in[v]) low[u] = min(low[u], dfn[v]);
  }
}`,
    python: `def tarjan(u):
    dfn[u] = low[u] = next_time()
    stack.append(u)
    in_stack[u] = True
    for v in graph[u]:
        if not dfn[v]:
            tarjan(v)
            low[u] = min(low[u], low[v])
        elif in_stack[v]:
            low[u] = min(low[u], dfn[v])`,
  },
  {
    id: 'modular',
    title: '模运算与逆元',
    domain: 'Math',
    band: '1400-1600',
    status: 'learning',
    summary: '在大数计数中保持数值可控，并通过逆元处理模意义下除法。',
    invariant: '每一步运算后都落回 [0, mod) 区间，等价类不变。',
    transition: '质数模下 a 的逆元可用 a^(mod-2) 计算。',
    complexity: '快速幂 O(log mod)。',
    proof: '费马小定理给出 a^(p-1)=1，因此 a^(p-2) 是 a 的乘法逆元。',
    prerequisites: ['gcd', '快速幂', '同余'],
    next: ['组合数', 'CRT', 'NTT'],
    mistakes: ['负数取模未修正', '非互质时求逆', '乘法溢出'],
    script: '先把模运算讲成“只关心余数的世界”，再说明除法必须换成乘逆元。',
    demo: 'knapsack',
    cpp: `long long mod_pow(long long a, long long e) {
  long long r = 1;
  while (e) {
    if (e & 1) r = r * a % MOD;
    a = a * a % MOD;
    e >>= 1;
  }
  return r;
}`,
    python: `def mod_pow(a, e, mod):
    r = 1
    while e:
        if e & 1:
            r = r * a % mod
        a = a * a % mod
        e >>= 1
    return r`,
  },
  {
    id: 'sieve',
    title: '筛法与质数表',
    domain: 'Math',
    band: '1400-1600',
    status: 'not-started',
    summary: '通过划去合数在线性或近线性时间内得到质数信息。',
    invariant: '每个被划去的数都有一个已发现的质因子作为证据。',
    transition: '埃氏筛从 p*p 开始划去 p 的倍数。',
    complexity: '埃氏筛 O(n log log n)，线性筛 O(n)。',
    proof: '小于 p*p 的 p 倍数已经被更小因子处理过。',
    prerequisites: ['整除', '倍数枚举', '数组标记'],
    next: ['欧拉函数', '积性函数', '质因数分解'],
    mistakes: ['从 2p 开始造成重复', '数组上界少一位', '把 1 当质数'],
    script: '让学生先手动划 2、3、5 的倍数，观察为什么 p*p 之前不用再划。',
    demo: 'knapsack',
    cpp: `for (int p = 2; p * p <= n; ++p) {
  if (!is_composite[p]) {
    for (int x = p * p; x <= n; x += p) is_composite[x] = true;
  }
}`,
    python: `for p in range(2, int(n ** 0.5) + 1):
    if not is_composite[p]:
        for x in range(p * p, n + 1, p):
            is_composite[x] = True`,
  },
  {
    id: 'flow',
    title: '网络流建模',
    domain: 'Graph',
    band: '1900-2200',
    status: 'not-started',
    summary: '把分配、割集、匹配等问题抽象成容量网络中的最大流。',
    invariant: '任意时刻容量约束和流量守恒都成立，残量边表示可撤销的选择。',
    transition: '不断在残量网络中寻找增广路并推送瓶颈流量。',
    complexity: 'Dinic 常见 O(EV^2)，二分图等结构更快。',
    proof: '不存在增广路时，当前流等于某个 s-t 割的容量。',
    prerequisites: ['BFS 分层', 'DFS 增广', '图建模'],
    next: ['费用流', '最小割应用'],
    mistakes: ['反向边编号错', '源汇建模不清', '容量单位不统一'],
    script: '把反向边讲成“后悔权”，让学生理解流不是一次性不可撤销的贪心。',
    demo: 'dijkstra',
    cpp: `while (bfs_level()) {
  fill(it.begin(), it.end(), 0);
  while (int pushed = dfs(s, INF)) flow += pushed;
}`,
    python: `while bfs_level():
    it = [0] * n
    while True:
        pushed = dfs(source, INF)
        if pushed == 0:
            break
        flow += pushed`,
  },
  {
    id: 'cht',
    title: '斜率优化 DP',
    domain: 'DP',
    band: '1900-2200',
    status: 'not-started',
    summary: '把转移改写为直线查询，用凸包维护候选决策。',
    invariant: '队列中保留的决策点在查询顺序下仍可能成为最优。',
    transition: '将 dp[j] + b[j] * x[i] + c[i] 视作直线 y=kx+b 的最小值查询。',
    complexity: '单调场景 O(n)，一般可用 Li Chao 树 O(n log C)。',
    proof: '被新直线永久支配的旧直线不会在任何后续 x 上成为最优。',
    prerequisites: ['DP 变形', '一次函数', '单调队列'],
    next: ['李超线段树', '分治优化 DP'],
    mistakes: ['没有验证斜率或查询点单调', '交点比较精度问题', '公式化简漏常数'],
    script: '先不讲数据结构，先让学生把转移式整理成“很多条线中选一条”。',
    demo: 'knapsack',
    cpp: `// dp[i] = min_j(line_j.query(x[i]) + extra[i])
// Maintain candidate lines by intersection order when slopes are monotonic.`,
    python: `# dp[i] = min(line.query(x[i]) for line in hull) + extra[i]
# Use a deque only when slopes and query x are monotonic.`,
  },
  {
    id: 'hld',
    title: '树链剖分',
    domain: 'Tree',
    band: '1600-1900',
    status: 'not-started',
    summary: '把树上路径拆成若干重链区间，用线段树处理路径查询。',
    invariant: '重儿子所在链尽量长，每次跳链都会跨过一条轻边。',
    transition: '比较 top[u] 与 top[v]，深链向上跳，直到同链后处理区间。',
    complexity: 'O(log^2 n) 路径查询或修改。',
    proof: '任意根到叶路径上的轻边数量不超过 log n，因此拆链次数受控。',
    prerequisites: ['DFS 序', '线段树', 'LCA 思想'],
    next: ['动态树', '虚树'],
    mistakes: ['dfn 与原编号混用', '重儿子初始化错误', '路径端点闭区间处理不一致'],
    script: '让学生把树拍平成数组，但保留“重链是一段连续区间”的关键印象。',
    demo: 'tree-dp',
    cpp: `while (top[u] != top[v]) {
  if (depth[top[u]] < depth[top[v]]) swap(u, v);
  answer(dfn[top[u]], dfn[u]);
  u = parent[top[u]];
}`,
    python: `while top[u] != top[v]:
    if depth[top[u]] < depth[top[v]]:
        u, v = v, u
    answer(dfn[top[u]], dfn[u])
    u = parent[top[u]]`,
  },
  {
    id: 'crt',
    title: '中国剩余定理',
    domain: 'Math',
    band: '1600-1900',
    status: 'not-started',
    summary: '合并多个同余方程，求满足所有余数条件的最小非负解。',
    invariant: '每次合并后，新方程与已处理方程组等价。',
    transition: '互质模数下用 M_i 和 M_i 的逆元构造贡献。',
    complexity: 'O(k log mod)。',
    proof: '构造项在自身模数下为目标余数，在其他模数下为 0。',
    prerequisites: ['扩展欧几里得', '逆元', '同余方程'],
    next: ['扩展 CRT', 'BSGS'],
    mistakes: ['模数不互质仍套普通 CRT', '乘法溢出', '答案未规范到最小非负'],
    script: '用“多个时钟同时指向指定刻度”解释，再转成代数构造。',
    demo: 'knapsack',
    cpp: `long long ans = 0;
for (int i = 0; i < k; ++i) {
  long long Mi = M / m[i];
  ans = (ans + a[i] * Mi % M * inv(Mi, m[i])) % M;
}`,
    python: `ans = 0
for ai, mi in equations:
    Mi = M // mi
    ans = (ans + ai * Mi * inv(Mi, mi)) % M`,
  },
]

const problems: Problem[] = [
  { source: 'AtCoder', id: 'DP D', title: 'Knapsack 1', rating: 1400, tags: ['DP', 'Knapsack'], topicId: 'knapsack', stage: '基础理解题', url: 'https://atcoder.jp/contests/dp/tasks/dp_d' },
  { source: 'CSES', id: '1158', title: 'Book Shop', rating: 1500, tags: ['DP'], topicId: 'knapsack', stage: '模板题', url: 'https://cses.fi/problemset/task/1158' },
  { source: 'CSES', id: '1131', title: 'Tree Diameter', rating: 1400, tags: ['Tree'], topicId: 'tree-dp', stage: '基础理解题', url: 'https://cses.fi/problemset/task/1131' },
  { source: 'CSES', id: '1130', title: 'Tree Matching', rating: 1700, tags: ['Tree DP'], topicId: 'tree-dp', stage: '变形题', url: 'https://cses.fi/problemset/task/1130' },
  { source: 'CSES', id: '1671', title: 'Shortest Routes I', rating: 1500, tags: ['Graph', 'Dijkstra'], topicId: 'dijkstra', stage: '模板题', url: 'https://cses.fi/problemset/task/1671' },
  { source: 'Codeforces', id: '20C', title: 'Dijkstra?', rating: 1600, tags: ['Shortest path'], topicId: 'dijkstra', stage: '综合题', url: 'https://codeforces.com/problemset/problem/20/C' },
  { source: 'CSES', id: '1682', title: 'Flight Routes Check', rating: 1600, tags: ['SCC'], topicId: 'scc', stage: '模板题', url: 'https://cses.fi/problemset/task/1682' },
  { source: 'CSES', id: '1713', title: 'Counting Divisors', rating: 1500, tags: ['Sieve'], topicId: 'sieve', stage: '基础理解题', url: 'https://cses.fi/problemset/task/1713' },
  { source: 'Codeforces', id: '475D', title: 'CGCDSSQ', rating: 1900, tags: ['Math'], topicId: 'modular', stage: '挑战题', url: 'https://codeforces.com/problemset/problem/475/D' },
  { source: 'CSES', id: '1681', title: 'Game Routes', rating: 1600, tags: ['DAG DP'], topicId: 'interval-dp', stage: '变形题', url: 'https://cses.fi/problemset/task/1681' },
]

const demoSteps = {
  knapsack: [
    { item: '初始化', capacity: 0, values: [0, 0, 0, 0, 0, 0, 0], note: '容量 0 到 6 的最优价值都从 0 开始。' },
    { item: '物品 A w=2 v=4', capacity: 6, values: [0, 0, 4, 4, 4, 4, 4], note: '倒序枚举容量，容量大于等于 2 时可以选 A。' },
    { item: '物品 B w=3 v=5', capacity: 5, values: [0, 0, 4, 5, 5, 9, 9], note: '容量 5 和 6 可以由 A+B 得到价值 9。' },
    { item: '物品 C w=4 v=7', capacity: 6, values: [0, 0, 4, 5, 7, 9, 11], note: '容量 6 选择 A+C，最终最优值更新为 11。' },
  ],
  dijkstra: [
    { current: 'S', dist: { S: 0, A: 2, B: 5, C: '∞', T: '∞' }, queue: ['A:2', 'B:5'], note: '从源点 S 出发，先得到 A 与 B 的候选距离。' },
    { current: 'A', dist: { S: 0, A: 2, B: 3, C: 6, T: '∞' }, queue: ['B:3', 'B:5', 'C:6'], note: 'A 出堆后确定，松弛 A->B 和 A->C。' },
    { current: 'B', dist: { S: 0, A: 2, B: 3, C: 4, T: 9 }, queue: ['C:4', 'C:6', 'T:9'], note: 'B 的距离更短，继续松弛得到 C=4 和 T=9。' },
    { current: 'C', dist: { S: 0, A: 2, B: 3, C: 4, T: 7 }, queue: ['T:7', 'T:9'], note: 'C 更新终点 T，最终最短路候选变为 7。' },
  ],
  'tree-dp': [
    { current: '4', values: { 1: '-', 2: '-', 3: '-', 4: '0/3', 5: '-', 6: '-' }, note: '叶子 4 完成：不选为 0，选为节点权重 3。' },
    { current: '5', values: { 1: '-', 2: '-', 3: '-', 4: '0/3', 5: '0/2', 6: '-' }, note: '叶子 5 完成，等待父节点 2 合并。' },
    { current: '2', values: { 1: '-', 2: '5/4', 3: '-', 4: '0/3', 5: '0/2', 6: '-' }, note: '节点 2 不选可取两个孩子最大值，选 2 则孩子都不能选。' },
    { current: '1', values: { 1: '9/10', 2: '5/4', 3: '0/5', 4: '0/3', 5: '0/2', 6: '0/4' }, note: '根节点合并左右子树，答案是 max(dp[root][0], dp[root][1])。' },
  ],
}

function App() {
  const [view, setView] = useState<ViewKey>('learn')
  const [domain, setDomain] = useState<Domain>('DP')
  const [band, setBand] = useState<RatingBand>('1400-1600')
  const [selectedId, setSelectedId] = useState('knapsack')
  const [demo, setDemo] = useState<DemoKind>('knapsack')
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(900)
  const [notes, setNotes] = useState<Record<string, string>>(() => readStorage('coach-notes', {}))
  const [records, setRecords] = useState<PracticeRecord[]>(() => readStorage('coach-records', []))
  const [targetBand, setTargetBand] = useState<RatingBand>('1600-1900')
  const [weakTopic, setWeakTopic] = useState('knapsack')
  const [days, setDays] = useState('周一, 周三, 周六')
  const [dark, setDark] = useState(false)

  const selectedTopic = topics.find((topic) => topic.id === selectedId) ?? topics[0]
  const visibleTopics = topics.filter((topic) => topic.domain === domain && topic.band === band)
  const topicProblems = problems.filter((problem) => problem.topicId === selectedTopic.id)
  const activeSteps = demoSteps[demo]
  const activeStep = activeSteps[step]
  const plan = useMemo(() => buildPlan(targetBand, weakTopic, days), [targetBand, weakTopic, days])
  const report = useMemo(() => buildReport(records), [records])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    window.localStorage.setItem('coach-notes', JSON.stringify(notes))
  }, [notes])

  useEffect(() => {
    window.localStorage.setItem('coach-records', JSON.stringify(records))
  }, [records])

  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % activeSteps.length)
    }, speed)
    return () => window.clearInterval(timer)
  }, [activeSteps.length, isPlaying, speed])

  function chooseTopic(topic: Topic) {
    setSelectedId(topic.id)
    setDemo(topic.demo)
    setStep(0)
    setView('learn')
  }

  function addRecord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const record: PracticeRecord = {
      id: crypto.randomUUID(),
      problem: String(data.get('problem') || ''),
      topicId: String(data.get('topicId') || selectedTopic.id),
      result: String(data.get('result') || 'AC') as ResultStatus,
      errorType: String(data.get('errorType') || '实现 bug'),
      note: String(data.get('note') || ''),
      createdAt: new Date().toLocaleString('zh-CN'),
    }
    setRecords((current) => [record, ...current])
    event.currentTarget.reset()
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Coach Tongguan</p>
          <h1>算法教练工作台</h1>
        </div>
        <nav className="nav-tabs" aria-label="主要模块">
          {[
            ['learn', '学'],
            ['visualize', '看'],
            ['practice', '练'],
            ['report', '总结'],
          ].map(([key, label]) => (
            <button key={key} className={view === key ? 'active' : ''} onClick={() => setView(key as ViewKey)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-stat">
          <span>知识点</span>
          <strong>{topics.length}</strong>
        </div>
        <div className="sidebar-stat">
          <span>记录</span>
          <strong>{records.length}</strong>
        </div>
        <label className="switch-row">
          <span>深色模式</span>
          <input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} />
        </label>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">学 {'->'} 看 {'->'} 练 {'->'} 总结</p>
            <h2>{selectedTopic.title}</h2>
          </div>
          <div className="top-actions">
            <button onClick={() => navigator.clipboard.writeText('C:\\Users\\Administrator\\Desktop\\学习\\tongguan\\public\\visualizations')}>
              复制学生端资源路径
            </button>
            <button onClick={() => setView('report')}>生成报告</button>
          </div>
        </header>

        {view === 'learn' && (
          <section className="view-grid">
            <div className="panel map-panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Knowledge Map</p>
                  <h3>知识地图</h3>
                </div>
                <div className="filters">
                  <select value={domain} onChange={(event) => setDomain(event.target.value as Domain)} aria-label="分类">
                    {domains.map((item) => <option key={item}>{item}</option>)}
                  </select>
                  <select value={band} onChange={(event) => setBand(event.target.value as RatingBand)} aria-label="难度段">
                    {bands.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
              </div>
              <div className="topic-lanes">
                {bands.map((lane) => (
                  <div className="lane" key={lane}>
                    <span>{lane}</span>
                    {topics.filter((topic) => topic.domain === domain && topic.band === lane).map((topic) => (
                      <button key={topic.id} className={topic.id === selectedId ? 'topic-node selected' : 'topic-node'} onClick={() => chooseTopic(topic)}>
                        <strong>{topic.title}</strong>
                        <small>{statusLabel[topic.status]}</small>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {visibleTopics.length === 0 && <p className="empty">这个分层还没有知识点，后续可继续补数据。</p>}
            </div>

            <TopicDetail
              topic={selectedTopic}
              problems={topicProblems}
              note={notes[selectedTopic.id] ?? ''}
              onNoteChange={(value) => setNotes((current) => ({ ...current, [selectedTopic.id]: value }))}
              onOpenDemo={() => {
                setDemo(selectedTopic.demo)
                setStep(0)
                setView('visualize')
              }}
            />
          </section>
        )}

        {view === 'visualize' && (
          <section className="panel visual-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Visualization</p>
                <h3>原理级可视化</h3>
              </div>
              <div className="segmented">
                {[
                  ['knapsack', '背包 DP'],
                  ['dijkstra', 'Dijkstra'],
                  ['tree-dp', '树形 DP'],
                ].map(([key, label]) => (
                  <button key={key} className={demo === key ? 'active' : ''} onClick={() => { setDemo(key as DemoKind); setStep(0) }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="demo-grid">
              <DemoCanvas demo={demo} step={step} />
              <div className="demo-side">
                <p className="eyebrow">Step {step + 1} / {activeSteps.length}</p>
                <h4>{'item' in activeStep ? activeStep.item : 'current' in activeStep ? `当前处理 ${activeStep.current}` : '后序合并'}</h4>
                <p>{activeStep.note}</p>
                <div className="demo-controls">
                  <button onClick={() => setStep((current) => Math.max(0, current - 1))}>上一步</button>
                  <button onClick={() => setIsPlaying((current) => !current)}>{isPlaying ? '暂停' : '播放'}</button>
                  <button onClick={() => setStep((current) => Math.min(activeSteps.length - 1, current + 1))}>下一步</button>
                  <button onClick={() => { setStep(0); setIsPlaying(false) }}>重置</button>
                </div>
                <label className="range-row">
                  <span>速度</span>
                  <input type="range" min="400" max="1600" step="100" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} />
                </label>
              </div>
            </div>
          </section>
        )}

        {view === 'practice' && (
          <section className="practice-grid">
            <div className="panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Four Weeks</p>
                  <h3>四周刷题计划</h3>
                </div>
              </div>
              <div className="planner-controls">
                <label>目标段位<select value={targetBand} onChange={(event) => setTargetBand(event.target.value as RatingBand)}>{bands.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>弱项<select value={weakTopic} onChange={(event) => setWeakTopic(event.target.value)}>{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label>
                <label>可刷题日<input value={days} onChange={(event) => setDays(event.target.value)} /></label>
              </div>
              <div className="plan-list">
                {plan.map((item) => (
                  <article key={item.week + item.day} className="plan-item">
                    <strong>第 {item.week} 周 - {item.day}</strong>
                    <span>{item.focus}</span>
                    <p>{item.problem.source} {item.problem.id} · {item.problem.title}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Record</p>
                  <h3>刷题记录</h3>
                </div>
              </div>
              <form className="record-form" onSubmit={addRecord}>
                <input name="problem" placeholder="题目，例如 CSES 1671" required />
                <select name="topicId" defaultValue={selectedTopic.id}>{topics.map((topic) => <option value={topic.id} key={topic.id}>{topic.title}</option>)}</select>
                <select name="result" defaultValue="AC"><option>AC</option><option>WA</option><option>TLE</option><option>No idea</option></select>
                <select name="errorType" defaultValue="实现 bug"><option>建模错误</option><option>状态定义错误</option><option>转移错误</option><option>边界错误</option><option>复杂度错误</option><option>实现 bug</option><option>证明不清</option><option>时间压力</option></select>
                <textarea name="note" placeholder="备注：卡住位置、复盘结论、下次重做日期" />
                <button type="submit">保存记录</button>
              </form>
              <div className="record-list">
                {records.map((record) => (
                  <article className="record-item" key={record.id}>
                    <strong>{record.problem}</strong>
                    <span>{record.result} · {topics.find((topic) => topic.id === record.topicId)?.title} · {record.createdAt}</span>
                    <p>{record.errorType}：{record.note || '暂无备注'}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {view === 'report' && (
          <section className="report-grid">
            <div className="panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Markdown</p>
                  <h3>学习报告</h3>
                </div>
                <button onClick={() => navigator.clipboard.writeText(report)}>复制报告</button>
              </div>
              <pre className="report-box">{report}</pre>
            </div>
            <div className="panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Review Queue</p>
                  <h3>复盘队列</h3>
                </div>
              </div>
              <div className="metric-grid">
                <Metric label="AC" value={records.filter((item) => item.result === 'AC').length} />
                <Metric label="WA" value={records.filter((item) => item.result === 'WA').length} />
                <Metric label="TLE" value={records.filter((item) => item.result === 'TLE').length} />
                <Metric label="无思路" value={records.filter((item) => item.result === 'No idea').length} />
              </div>
              <ul className="review-list">
                {records.filter((item) => item.result !== 'AC').map((record) => (
                  <li key={record.id}>{record.problem}：{record.errorType}，建议 1/3/7/21 天重做。</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </section>
    </main>
  )
}

function TopicDetail({ topic, problems, note, onNoteChange, onOpenDemo }: {
  topic: Topic
  problems: Problem[]
  note: string
  onNoteChange: (value: string) => void
  onOpenDemo: () => void
}) {
  return (
    <div className="panel detail-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">{topic.domain} · CF {topic.band}</p>
          <h3>{topic.title}</h3>
        </div>
        <span className={`status ${topic.status}`}>{statusLabel[topic.status]}</span>
      </div>
      <p className="lead">{topic.summary}</p>
      <div className="detail-grid">
        <InfoBlock title="核心不变量" text={topic.invariant} />
        <InfoBlock title="状态与转移" text={topic.transition} />
        <InfoBlock title="复杂度" text={topic.complexity} />
        <InfoBlock title="证明要点" text={topic.proof} />
      </div>
      <div className="tag-row">{topic.prerequisites.map((tag) => <span key={tag}>前置：{tag}</span>)}{topic.next.map((tag) => <span key={tag}>后续：{tag}</span>)}</div>
      <div className="code-columns">
        <pre><code>{topic.cpp}</code></pre>
        <pre><code>{topic.python}</code></pre>
      </div>
      <div className="teacher-box">
        <strong>10 分钟讲解稿</strong>
        <p>{topic.script}</p>
        <strong>常见学生错误</strong>
        <ul>{topic.mistakes.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <button className="primary-action" onClick={onOpenDemo}>打开对应可视化</button>
      <div className="problem-strip">
        {problems.map((problem) => (
          <a href={problem.url} target="_blank" key={problem.id}>
            <span>{problem.stage}</span>
            <strong>{problem.source} {problem.id}</strong>
            <small>{problem.title} · {problem.rating}</small>
          </a>
        ))}
      </div>
      <label className="note-editor">
        我的总结 Markdown
        <textarea value={note} onChange={(event) => onNoteChange(event.target.value)} placeholder="什么时候使用、模板关键点、易错点、讲给学生时的例子..." />
      </label>
    </div>
  )
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return <article className="info-block"><strong>{title}</strong><p>{text}</p></article>
}

function Metric({ label, value }: { label: string; value: number }) {
  return <article className="metric"><span>{label}</span><strong>{value}</strong></article>
}

function DemoCanvas({ demo, step }: { demo: DemoKind; step: number }) {
  if (demo === 'knapsack') return <KnapsackDemo step={step} />
  if (demo === 'dijkstra') return <DijkstraDemo step={step} />
  return <TreeDpDemo step={step} />
}

function KnapsackDemo({ step }: { step: number }) {
  const data = demoSteps.knapsack[step]
  return (
    <div className="demo-canvas">
      <div className="dp-table">
        {data.values.map((value, index) => (
          <div key={index} className={index === data.capacity ? 'cell active' : 'cell'}>
            <span>c={index}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="decision-row">
        <span>不选：保留旧值</span>
        <span>选择：检查 c - w 的历史最优</span>
      </div>
    </div>
  )
}

function DijkstraDemo({ step }: { step: number }) {
  const data = demoSteps.dijkstra[step]
  const nodes = [
    ['S', 50, 120], ['A', 180, 60], ['B', 180, 180], ['C', 330, 110], ['T', 470, 140],
  ] as const
  return (
    <div className="demo-canvas">
      <svg viewBox="0 0 520 250" className="graph-svg" role="img" aria-label="Dijkstra 图演示">
        {[[50, 120, 180, 60, '2'], [50, 120, 180, 180, '5'], [180, 60, 180, 180, '1'], [180, 60, 330, 110, '4'], [180, 180, 330, 110, '1'], [330, 110, 470, 140, '3'], [180, 180, 470, 140, '6']].map((edge, index) => (
          <g key={index}>
            <line x1={edge[0]} y1={edge[1]} x2={edge[2]} y2={edge[3]} />
            <text x={(Number(edge[0]) + Number(edge[2])) / 2} y={(Number(edge[1]) + Number(edge[3])) / 2 - 4}>{edge[4]}</text>
          </g>
        ))}
        {nodes.map(([name, x, y]) => (
          <g key={name}>
            <circle cx={x} cy={y} r="24" className={data.current === name ? 'current-node' : ''} />
            <text x={x} y={y + 5}>{name}</text>
          </g>
        ))}
      </svg>
      <div className="dist-grid">
        {Object.entries(data.dist).map(([node, value]) => <span key={node}>{node}: {value}</span>)}
      </div>
      <p className="queue">优先队列：{data.queue.join(' / ')}</p>
    </div>
  )
}

function TreeDpDemo({ step }: { step: number }) {
  const data = demoSteps['tree-dp'][step]
  const nodes = [
    ['1', 260, 45], ['2', 160, 125], ['3', 360, 125], ['4', 95, 205], ['5', 215, 205], ['6', 410, 205],
  ] as const
  const edges = [[260, 45, 160, 125], [260, 45, 360, 125], [160, 125, 95, 205], [160, 125, 215, 205], [360, 125, 410, 205]]
  return (
    <div className="demo-canvas">
      <svg viewBox="0 0 520 260" className="graph-svg tree-svg" role="img" aria-label="树形 DP 演示">
        {edges.map((edge, index) => <line key={index} x1={edge[0]} y1={edge[1]} x2={edge[2]} y2={edge[3]} />)}
        {nodes.map(([name, x, y]) => (
          <g key={name}>
            <circle cx={x} cy={y} r="24" className={data.current === name ? 'current-node' : ''} />
            <text x={x} y={y + 4}>{name}</text>
            <text className="node-value" x={x} y={y + 43}>{data.values[Number(name) as keyof typeof data.values]}</text>
          </g>
        ))}
      </svg>
      <p className="queue">节点旁数值格式：不选 / 选</p>
    </div>
  )
}

function buildPlan(targetBand: RatingBand, weakTopic: string, days: string) {
  const usableDays = days.split(/[,，、\s]+/).filter(Boolean)
  const weakProblems = problems.filter((problem) => problem.topicId === weakTopic)
  const bandProblems = problems.filter((problem) => {
    if (targetBand === '1400-1600') return problem.rating <= 1600
    if (targetBand === '1600-1900') return problem.rating >= 1500 && problem.rating <= 1900
    return problem.rating >= 1700
  })
  const pool = [...weakProblems, ...bandProblems, ...problems]
  return Array.from({ length: 12 }, (_, index) => ({
    week: Math.floor(index / 3) + 1,
    day: usableDays[index % Math.max(usableDays.length, 1)] ?? '周六',
    focus: index < 4 ? '弱项巩固' : index < 8 ? '变形与混合标签' : '综合训练与复盘',
    problem: pool[index % pool.length],
  }))
}

function buildReport(records: PracticeRecord[]) {
  const total = records.length
  const ac = records.filter((record) => record.result === 'AC').length
  const wa = records.filter((record) => record.result === 'WA').length
  const tle = records.filter((record) => record.result === 'TLE').length
  const noIdea = records.filter((record) => record.result === 'No idea').length
  const accuracy = total ? Math.round((ac / total) * 100) : 0
  const byTopic = topics.map((topic) => {
    const rows = records.filter((record) => record.topicId === topic.id)
    if (!rows.length) return ''
    const passed = rows.filter((record) => record.result === 'AC').length
    return `- ${topic.title}: ${rows.length} 题，通过 ${passed} 题，建议复盘 ${topic.mistakes[0]}。`
  }).filter(Boolean).join('\n')
  const wrong = records.filter((record) => record.result !== 'AC').map((record) => `- ${record.problem} - ${record.result}: ${record.errorType}。${record.note}`).join('\n')
  return `# 算法学习报告

生成时间: ${new Date().toLocaleString('zh-CN')}
练习周期: 本地记录全部数据

## 总体统计

- 总题数: ${total}
- AC: ${ac}
- WA: ${wa}
- TLE: ${tle}
- 无思路: ${noIdea}
- 总正确率: ${accuracy}%

## 分知识点掌握情况

${byTopic || '- 暂无记录，先完成 3 道题建立基线。'}

## 错题详情

${wrong || '- 暂无错题。'}

## 后续复习建议

- 对非 AC 题加入 1/3/7/21 天复盘队列。
- 每个知识点通关前至少完成 3-5 道代表题，并能讲清核心不变量。
- 教练输出任务：写一段 10 分钟讲解稿，准备 2 个学生常见错误和 1 个课堂样例。`
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : fallback
  } catch {
    return fallback
  }
}

export default App
