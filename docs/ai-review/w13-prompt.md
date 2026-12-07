# W13 · 任务 3 发给 AI 的 Prompt（原文）

> 约束：不要改代码，先只做分析。

下面是我这个 React + TypeScript 项目里当前的路由配置，全部集中在 `src/App.tsx`：

```tsx
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/todos" element={<TodoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

项目情况：

- Vite + React 19 + TypeScript（strict）；
- 只有上面这 3 条路由，没有嵌套路由、没有权限控制、没有懒加载；
- `ThemeProvider` 在 `main.tsx` 里包住 `<App />`（Context 提供 light/dark 主题）；
- `/todos` 里是 W12 的 `TodoApp`，它自己用 `useState(() => ...)` 惰性初始化从 `localStorage` 读数据；
- 顶部导航用 `NavLink`，靠 `isActive` 给当前页加 active class。

请回答三个问题，仍然不要改代码：

1. 当前这种「路由配置都写在 App.tsx 里」的组织方式，是否值得抽离成独立的 `routes.tsx` / `router.tsx`？请给出结论和判断依据。
2. 如果抽离，会不会引入不必要的复杂度（文件更多、层次更深）？请具体说明多出来哪些文件和概念。
3. 抽离 / 重构成 `createBrowserRouter` + `RouterProvider` 这类写法时，ThemeProvider 和 TodoApp 的 state 会不会因为重新挂载而丢失？切换路由时 Provider 会不会被重建？请结合组件树说明。

最后请明确一句：**以现在的项目规模，你建议抽离还是保持现状？**
