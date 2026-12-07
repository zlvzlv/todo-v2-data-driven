# W13 · 任务 3：AI 路由抽离建议摘录 + 我的审查

## AI 回复原文摘录（节选）

> **结论：以当前规模，不建议抽离。** 3 条路由、没有嵌套、没有权限、没有懒加载，把
> `<Routes>` 抽到一个 `routes.tsx` 里只是把 15 行 JSX 换个文件放，组件树没有变化，收益接近 0，
> 但会多一次「从 App.tsx 跳到 routes.tsx 才能看清有哪些路径」的阅读成本。
>
> **什么时候值得抽离**：①路由数量增长到 8~10 条以上，或出现嵌套路由（Layout + Outlet）；
> ②要按路由做代码分割（`React.lazy` + `Suspense`）；③多角色/权限路由表；
> ④需要在非组件环境（比如测试、菜单生成）复用路由表。满足其中任意一条，抽离才有净收益。
>
> **如果一定要抽离，注意 Provider 层级**：建议保留 `BrowserRouter`（或 `createBrowserRouter`）
> 在 `ThemeProvider` 的**内层**，也就是 `<ThemeProvider><BrowserRouter>...`。
> 因为路由切换只重建 `Routes` 匹配到的页面元素，Provider 如果放在 Router 外面就不会被重建；
> 一旦你把 `ThemeProvider` 放进某个 Layout 组件或某个 Route 的 element 里，切页时它就会卸载重建，
> 主题 state 回到默认值，只能靠 localStorage 兜底，会出现一次「闪回浅色」。
>
> **关于 TodoApp 的 state**：`/todos → / → /todos` 时 `TodoPage`/`TodoApp` 会卸载再挂载，
> 这是路由的正常行为，state 本身一定会丢，能否恢复完全取决于 `useState` 惰性初始化有没有从
> localStorage 读回数据。你现在的 W12 实现是 `useState(() => loadInitialState())`，所以会恢复；
> 但如果你把读取放在 `useEffect` 里，第一次渲染就是空列表，还可能先写空快照覆盖已有数据。
>
> **如果重构为 createBrowserRouter**：`RouterProvider` 本身要放在 `ThemeProvider` 内层；
> 另外 data router 会引入 loader/action 的新概念，对纯前端 localStorage 应用没有收益，
> 反而要把 `App.tsx` 里的 `BrowserRouter` 换成 `RouterProvider`，改动面比"抽离一个文件"大。
> 更小的替代方案：把 `<AppNav>` 抽成组件（你已经做了一半），路由表继续留在 `App.tsx` 内联。

## 我的审查（AI 没提到的角度 + 复杂度评估 + 验证方式 + 处置）

见报告第三部分；仓库里对应结论：暂不抽离路由表，只把导航拆成 `AppNav` 组件。
