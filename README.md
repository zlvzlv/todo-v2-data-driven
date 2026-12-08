# Todo V4.0 · React 组件重构

在 V3.0（TS + Vite + ESLint + 版本化存储 + 40 条单测）的基础上完成 V4.0：
把原生 DOM 版本迁移成真正的 React 组件化版本，并做单测回归 + 真实浏览器行为验证。

- **组件拆分**：`TodoApp`（唯一持有 state）/ `TodoForm` / `TodoList` / `TodoItem`，
  数据向下传（props）、事件向上传（回调）。
- **State 驱动**：`useState` 管理 `todos / filter`，增删改全部走 `todo.ts` 纯函数做不可变更新，
  组件里没有任何 DOM 查询或 `innerHTML`。
- **双轨验证**：`npm test` 40 条全绿（轨道 A）+ 真实 Edge 无头浏览器操作页面并比对
  state 与 DOM（轨道 B，日志见 `docs/ai-review/w11-ui-console.log`）。
- **AI「假 React」审查**：AI 的修复版仍有 DOM 操作、对象变异、空值校验丢失三类残留，
  业务规则用例 3 条全红（`w11-ai-fix-tests.log`），人工拒绝后重写。

## W13：V4.0 RC（React Router 接入）

在 W12（Context 主题切换 + useEffect 持久化）之上做工程升级，不重写 Todo 业务组件：

- **页面拆分**：`src/pages/HomePage.tsx`（介绍 + `Link` 去 /todos）、`src/pages/TodoPage.tsx`
  （直接挂 W12 的 `TodoApp`，state 与 localStorage 持久化完全保留）、`src/pages/NotFoundPage.tsx`
  （404 + 回首页 Link）。
- **路由**：`src/App.tsx` 用 `BrowserRouter` 包 `Routes`，三条路由 `/` → HomePage、
  `/todos` → TodoPage、`*` → NotFoundPage；顶部 `AppNav` 用两个 `NavLink`，
  `isActive` 给当前页加 `active` class。
- **主题与状态**：`ThemeProvider` 仍在 `main.tsx` 里包住 `<App />`，切路由不卸载、主题不重置；
  Todo 数据靠 `TodoApp` 的 `useState` 惰性初始化从 localStorage 恢复。
- **构建与验证**：`npx tsc --noEmit` / `npm run lint` / `npm test`（40 条）/ `npm run build` 全过，
  `npm run preview`（默认 4173）验证生产产物；真实 Edge 无头浏览器逐项验证首页 / 待办 / 兜底 /
  刷新 / 前进后退 / 主题跨页，结论见 `docs/ai-review/w13-ui-check.log`。
- **排错证据**：第一版 `App.tsx` 故意写坏（default export 被当成命名导入 + Route 上多写 `end`），
  `npx tsc --noEmit --pretty` 的真实报错见 `docs/ai-review/w13-tsc-error.log`。
- **AI 建议审查**：路由表是否值得抽离成 `routes.tsx`，Prompt 与 AI 回复原文见
  `docs/ai-review/w13-prompt.md` / `w13-router-review.md`，结论是暂不抽离、只拆 `AppNav`。

## W14：V4.0 正式版（自定义 Hook + 重渲染优化 + 架构审查）

在 V4.0 RC 上做工程收尾，不重写 Todo 业务逻辑：

- **自定义 Hook**：新建 `src/hooks/useTodos.ts`，用 `useState` + 函数式更新
  `setTodos((prev) => ...)` 封装 `addTodo / toggleTodo / removeTodo`（另补 `editTodo`
  与只读的 `findTodo`，因为页面拿不到 `setTodos`）；操作函数全部用 `useCallback` 包住，
  依赖数组都是 `[]`（函数式更新不依赖外部可变值）。
- **状态独立验证**：新建最小演示页 `src/pages/ArchivePage.tsx`（纯内存、不做归档流程），
  与 `TodoPage` 各调一次 `useTodos`，路由 `/archive`；实测两页互不串数据、存档页刷新回初始态。
- **容器化**：`TodoPage` 变成容器——状态逻辑在 Hook 里、持久化（localStorage）留在页面；
  `TodoForm / TodoList / TodoItem` 三个子组件代码未改写，W12 的 `TodoApp` 因状态持有者上移而删除。
- **重渲染优化**：先测量再优化——`React.memo(TodoItem)` + Hook 内 `useCallback` +
  `useMemo` 过滤。生产产物实测：勾选 1 条时条目重渲染 **3 → 1**，切筛选时 **3 → 0**；
  打字本来就不触发列表重渲染（输入 state 在 `TodoForm` 内部）。另做了「把输入 state 提升到
  页面」的对照实验（不带 memo 时 6 个字符 → 18 次条目重渲染），证明局部 state 才是第一道优化。
- **架构审查**：`useTodos` 被两页调用**不等于**共享状态；方案 A（各页独立）vs 方案 B
  （状态提升 / Context）的比较与结论见 `docs/ai-review/w14-prompt.md` / `w14-review.md`，
  结论是当前规模维持方案 A、不为演示页引入 Context/Store。
- **验证**：`tsc --noEmit` / `eslint` / `npm test`（40 条）/ `npm run build` 全过；
  真实 Edge 逐项验证三页路由、两页状态独立、纯内存页刷新、编辑/删除、404 兜底与生产产物，
  日志见 `docs/ai-review/w14-ui-check.log`；重渲染数据见 `w14-render-measurement.log`。
- **排错证据**：第一版 Hook/页面故意写坏，`npx tsc --noEmit --pretty` 报 10 条错（TS2304/
  TS7006×6/TS2741/TS2353/TS2307），修正后通过，见 `docs/ai-review/w14-tsc-error.log`。
- **真实浏览器测出的设计缺陷**：第一版 `addTodo` 把结果写在 `setTodos` 的 updater 闭包里再返回，
  浏览器实测发现 updater 在函数返回之后才执行（StrictMode 下还执行两次），导致 /archive 里
  「列表加进去了但输入框不清空、还误报错」。修复为「`checkText` 同步校验 + 列表仍函数式更新」，
  修复前后证据见 `docs/ai-review/w14-add-race.log`。

## 目录

```text
src/
  App.tsx                   W14 应用外壳：BrowserRouter + 四条路由（含 /archive）+ AppNav
  pages/
    HomePage.tsx            首页：项目介绍 + Link 进入 /todos
    TodoPage.tsx            待办页（容器）：useTodos + localStorage 持久化 + 过滤/计数
    ArchivePage.tsx         W14 新建：归档演示页（纯内存、不做归档流程）
    NotFoundPage.tsx        兜底页：path="*" 命中，404 + 回首页 Link
  hooks/
    useTodos.ts             W14 自定义 Hook：useState + 函数式更新 + useCallback 封装增删改
  components/
    TodoForm.tsx            受控输入 + 提交回调（Enter 兼容中文输入法）
    TodoList.tsx            列表：空态 / 映射 TodoItem
    TodoItem.tsx            单条：checkbox + 文本 + 编辑/删除按钮（W14 用 React.memo 包住）
    ThemeToggle.tsx         主题切换按钮（消费 ThemeContext）
    ThemeStatus.tsx         统计栏里的当前主题（消费 ThemeContext）
  context/
    ThemeContext.tsx        ThemeProvider + useTheme（light/dark + localStorage）
  main.tsx                 React 挂载入口（createRoot + StrictMode + ThemeProvider + App）
  todo.ts                  数据层纯函数（addTodo/toggleTodo/updateTodo/...）
  storage.ts               V3 版本化存储 + v1/v2 数据迁移
  storage.test.ts          存储迁移测试 11 条
  todo.test.ts             手写单测 16 条
  todo.ai.patched.test.ts  审查 AI 生成测试后修补的 13 条
  styles.css               样式（含 W13 导航 / 首页 / 404 样式）
docs/ai-review/
  w14-prompt.md            W14 任务 3 发给 AI 的方案比较 Prompt 原文（含提问前的独立判断）
  w14-review.md            AI 回复原文摘录 + 逻辑复用/状态共享审查结论
  w14-tsc-error.log        故意写坏的第一版 npx tsc --noEmit --pretty 真实报错（10 条）
  w14-checks.log           tsc / lint / test / build 四项真实输出
  w14-render-measurement.log  优化前 / 只加 memo / 优化后 / 输入 state 提升对照实验的日志
  w14-render-experiment.md 测量方法、真实数据表与结论（含 useMemo 收益判断）
  w14-add-race.log         浏览器实测出的 addTodo 返回值缺陷：现象、根因调试、修复前后数据
  w14-ui-check.log         真实浏览器逐项行为验证结论（含生产产物复测）
  w13-prompt.md            W13 任务 3 发给 AI 的路由抽离 Prompt 原文
  w13-router-review.md     AI 建议原文摘录 + 抽离结论
  w13-tsc-error.log        修正前 npx tsc --noEmit --pretty 的真实报错
  w13-checks.log           tsc / lint / test / build 四项真实输出
  w13-ui-check.log         真实浏览器逐项行为验证结论
  w11-prompt.md            任务 3 的结构化 Prompt（不许保留 DOM 操作/变异）
  w11-ai-fix.tsx           AI「假 React」修复版原稿（留档，不参与构建）
  w11-ai-fix-tests.log     AI 版业务规则用例 3 failed 的真实日志
  w11-review.md            范式残留 / 业务行为 / 处置结论
  w11-ui-console.log       CDP 捕获的页面控制台 state 与 UI 操作结果
  w10-*.md / w10-*.log     W10 工程化审查证据（历史）
  prompt.md                W9 测试审查 Prompt（历史）
index.html                 Vite 入口（只留 #root + main.tsx）
```

## 运行

```bash
npm install
npm run test          # vitest run，40 条用例
npm run typecheck     # tsc --noEmit（strict + noUncheckedIndexedAccess）
npm run lint          # eslint src --ext .ts,.tsx
npm run format:check  # prettier --check
npm run build         # tsc --noEmit && vite build
npm run preview       # 预览生产产物（默认 http://localhost:4173/）
npm run dev           # 本地起 Vite（http://localhost:5173/）
```

## React 重构要点

1. **单一数据源**：`todos` / `filter` 只存在于 `TodoApp`；子组件只拿 props、只调回调，
   不在组件里各自存一份列表副本。
2. **不可变更新**：`setTodos(addTodo(todos, text, nextId(todos)))` 这种写法，
   而不是 `todos.push(...)` 或改 `t.completed`；纯函数 `todo.ts` 同时被单测覆盖。
3. **业务逻辑不进组件**：空值/超长校验、id 生成、toggle 逻辑都在 `todo.ts`，
   所以从 DOM 版迁到 React 版时，40 条单测一行没改就全绿 —— 这就是"业务逻辑没被 UI 框架绑架"。
4. **受控组件**：`TodoForm` 的输入框 `value + onChange` 成对；回车提交兼容拼音输入法的 `isComposing`。
5. **持久化**：`TodoApp` 用 `useEffect` 在 `todos/filter` 变化时写入版本化快照，
   启动时走 `readSnapshot` 迁移 W9 老数据。
6. **DOM 自查**：全项目只有 `main.tsx` 的 `document.getElementById('root')` 挂载点一处，
   `src/components` 下 0 处 DOM 查询 / `innerHTML` / 对象变异。
7. **路由边界（W13）**：`ThemeProvider` 在 `App` 外层（`main.tsx`），`BrowserRouter` 在 `App` 内层，
   所以切路由只重建页面、不重建 Provider；`TodoApp` 的 state 会随页面卸载而丢，
   靠 localStorage 惰性初始化恢复——这正是"切页后数据仍在"的验证点。
8. **状态所有权（W14）**：`useTodos` 只复用逻辑、不复用状态；`TodoPage` 与 `ArchivePage`
   各调一次就是两份独立 state，归档演示页甚至不接 localStorage（刷新即清空），
   这正是"逻辑复用 ≠ 状态共享"的实证。
9. **优化顺序（W14）**：先观察 → 再测量 → 后优化。`React.memo` 单独用没有收益（回调身份
   每次变），必须和 Hook 内的 `useCallback` 配套；`useMemo` 只用在派生的过滤结果上，
   简单计数不缓存。优化不是越多越好，要有测量数据支撑。
