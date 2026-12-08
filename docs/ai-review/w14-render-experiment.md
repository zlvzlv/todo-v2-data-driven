# W14 重渲染观察与性能优化：测量方法、真实数据与临时实验

## 1. 测量方法

- 临时在 `TodoItem` 里加 `console.log('[render] TodoItem#' + todo.id + ' ' + todo.text)`，
  在 `TodoPage` 里加 `console.log('[render] TodoPage', filter, todos.length)`（观察完已删除）。
- 用 `tools/measure-render.mjs` 驱动真实 Edge（headless + puppeteer.connect + CDP 的
  `page.on('console')`）收集日志：先加 3 条固定任务，再分别做三个动作，每个动作前清空缓冲：
  - A：在输入框连续打 6 个字符；
  - B：勾选第 1 条待办；
  - C：点「未完成」筛选（此刻 3 条都未完成，可见集合不变，不新增/不灭失条目）。
- **为什么用 `vite preview` 的生产产物而不是 dev server**：dev 下 React StrictMode 会把
  组件渲染两次（React 19 开发模式的重复调用），日志条数会翻倍，做计数对比会被污染；
  生产产物里没有这层重复渲染，数到的就是真实渲染次数。

## 2. 三轮测量的真实数据（3 条待办，页面重渲染次数 / TodoItem 重渲染次数）

| 轮次 | 代码状态 | A 打字 6 字符 | B 勾选 1 条 | C 切「未完成」筛选 |
| --- | --- | --- | --- | --- |
| before | Hook 里是普通函数，TodoItem 未包 memo | 0 / 0 | 1 / **3** | 1 / **3** |
| memo | 只给 TodoItem 包 `React.memo`，回调仍每次换身份 | 0 / 0 | 1 / **3** | 1 / **3** |
| after | `memo` + Hook 内 `useCallback` + `useMemo` | 0 / 0 | 1 / **1** | 1 / **0** |

结论：

1. **打字本来就不会让条目重渲染**：输入框的文本 state 在 `TodoForm` 内部，`TodoPage`
   根本不会因为打字而重渲染，所以 A 场景三轮都是 0 / 0 —— 这不是优化收益，是 W12 留下的
   局部 state 设计本来就对。
2. **只加 `React.memo` 没有收益**：B/C 仍然是 3 次。因为 `onToggle/onRemove/onEdit` 是
   页面每次渲染时新建的函数，`memo` 的浅比较每次都能看到“新 props”，直接判定需要重渲染。
3. **`memo` + `useCallback` 才真正生效**：勾选时只有被改的那条重渲染（3 → 1），切筛选时
   可见条目 props 全没变，全部跳过（3 → 0）。

## 3. 对照实验：把输入框 state 提升到页面会怎样

为了验证“打字引发重渲染”到底在什么条件下成立，临时把 `TodoForm` 的文本 state 提升到
`TodoPage`（`text/onTextChange` 变成 props），其他逻辑不动，重新 build 后测 A 场景：

- 提升 state + 有 `memo`：打字 6 字符 → `TodoPage` 重渲染 **6** 次，`TodoItem` 重渲染 **0** 次
  （页面每次都渲染，但 memo 把条目挡住了）。
- 提升 state + 去掉 `memo`：打字 6 字符 → `TodoPage` 重渲染 **6** 次，`TodoItem` 重渲染
  **18** 次（3 条 × 6 次，经典的“每敲一个字全列表重渲染”）。

实验后已把 `TodoForm` / `TodoPage` 恢复原样（`git status` 干净），临时改动只在
`captures/render-lift-*.log` 里留了数据。这个对照说明：**局部 state 是最有效的“优化”**，
`React.memo` 只是兜底；如果一开始就把输入 state 提到页面，再靠 memo 硬扛，等于先制造问题
再打补丁。

## 4. 关于 `useMemo` 的真实收益

`useMemo` 缓存的是 `filterTodos(todos, filter)` 的结果。本项目里 `TodoPage` 只在
`todos/filter` 变化时重渲染，所以去掉 `useMemo` 时过滤函数也只在这些时候重算，**在本项目
规模（n≈3）下收益可以忽略**。保留它的理由是语义清晰（明确“过滤结果是派生数据”），
但我没有把它算进性能收益；同理，`共 N 条 / 未完成 M 条` 这种 O(n) 简单计数没有再包
`useMemo` —— 缓存本身也有成本，简单计算不值得。
