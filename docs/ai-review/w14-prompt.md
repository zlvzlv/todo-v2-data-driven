# W14 任务 3 Prompt（发给 AI 的原文）

> 提问前的独立判断（先写下来再提问，避免被 AI 的说法带跑）：
> 我的判断是「两次调用 useTodos 一定不共享状态」。理由是：Hook 只是把 `useState` 的调用
> 打包成一个可复用函数，真正存状态的地方是「调用 Hook 的那个组件」——`TodoPage` 调一次
> `useState`、`ArchivePage` 再调一次 `useState`，是两份独立 state。所以 `useTodos` 复用
> 的是「逻辑」，不是「数据」。如果要让两页看到同一份 Todo，就得把状态来源挪到两页的共同
> 上层（提升到 `App` 再往下传，或者放进 Context），而不是多调几次 Hook。

下面是发给 deepseek 的 Prompt 原文：

```text
背景：Vite + React 19 + TypeScript（strict）的 Todo 项目 V4.0，React Router 7。
本周新建了自定义 Hook src/hooks/useTodos.ts：

export function useTodos(initialTodos: readonly Todo[] = EMPTY_TODOS): UseTodosApi {
  const [todos, setTodos] = useState<readonly Todo[]>(initialTodos);
  // addTodo / toggleTodo / removeTodo / editTodo 都用 setTodos((prev) => ...) 函数式更新，
  // 并且都用 useCallback 包了一层；页面拿不到 setTodos。
  return { todos, addTodo, toggleTodo, removeTodo, editTodo, findTodo };
}

两个页面分别这样调用（这就是发给你的上下文代码）：

// src/pages/TodoPage.tsx —— 待办页，数据来自 localStorage，需要持久化
const { todos, addTodo, toggleTodo, removeTodo, editTodo, findTodo } = useTodos(initial.todos);

// src/pages/ArchivePage.tsx —— 本周新建的最小演示页，纯内存、不做归档流程
const { todos, addTodo, toggleTodo, removeTodo } = useTodos(DEMO_ARCHIVED);

问题（不要改任何代码，只做判断和比较）：
1. 两次调用同一个 useTodos，两页的 todos 是同一份数据还是两份？请结合 useState 的机制
   解释清楚，说明「逻辑复用」和「状态共享」的区别。
2. 如果我要让 /todos 和 /archive 共享同一份 Todo 数据，是不是只要两页都调用 useTodos
   就行？如果不行，状态来源应该调整到哪里？请比较两种方案：
   方案 A：各页独立（现状）；方案 B：状态提升到共同父级 / 用 Context 共享。
   分别说明它们的适用业务场景、改造代价、以及各自的风险。
3. 结合我这个项目的规模（只有 2 个业务页面、ArchivePage 是演示页、没有跨页数据一致性
   的强需求），你建议现在改造成方案 B 吗？请明确给结论。
4. 如果我以后真要共享，改造 useTodos 的最小代价做法是什么？会不会需要引入 useReducer、
   Context、甚至状态管理库？请按「最小改动 → 更重方案」排序，并说明每一步多出什么。
```
