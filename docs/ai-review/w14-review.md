# W14 任务 3：AI 方案比较与架构审查（回复原文摘录 + 审查结论）

## 1. AI 回复原文摘录（节选，未改写成自己的总结）

> **关于问题 1（是否共享）**：“不会共享。`useTodos` 只是把 `useState`、`useCallback` 这些
> Hook 调用打包成一个函数，**状态真正存放在调用方组件的 Fiber 上**。`TodoPage` 调用一次
> `useTodos()` 会在自己的组件实例里挂一条 hooks 链表，`ArchivePage` 调用一次会在自己的
> 组件实例里再挂一条，两边的 `todos`/`setTodos` 互不相干。Hook 复用的一直是**逻辑**，
> 不是**状态**；想共享状态只有两条路：把状态提到共同父级再用 props 传下去，或者用 Context
> 把状态放进去。”

> **关于问题 2（方案比较）**：“方案 A：两页各自 `useTodos`，适合数据本来就不需要一致的
> 场景，比如演示页、草稿页、同一类表单的不同实例；好处是零耦合、页面卸载即销毁、互不影响，
> 缺点是同一份业务数据不能跨页联动。方案 B：状态提升到共同父级（`App`/Layout）再通过 props
> 或 Context 下发，适合「一个页面修改、另一个页面要立即看到」的场景，比如待办从 /todos
> 归档后要到 /archive 查看；代价是父级就变成数据所有者，持久化、加载态、错误处理都要
> 跟着搬家，Context 还要注意「value 每次渲染都是新对象」导致所有消费者重渲染。”

> **关于问题 3（本项目建议）**：“以你现在 2 个业务页面、ArchivePage 只是演示页的规模，
> **不建议现在改成方案 B**。方案 B 会打破 `useTodos` 的封装边界：现在页面拿不到 `setTodos`，
> 改成 Context 后要么把 `setTodos` 暴露给 Provider，要么把整个 Hook 改成 `useReducer` +
> `dispatch`，对没有跨页一致性需求的项目是纯成本。”

> **关于问题 4（最小代价路径）**：“第一步：把 `useTodos` 的调用从页面提到共同的父组件，
> 用 props 往下传（`todos/onAdd/onToggle/onRemove`），Hook 本身不用改——只多一层 props
> 透传；第二步：如果层级变深，再换成 Context Provider，把 `{todos, addTodo, ...}` 作为
> value 下发，此时要按「state 与 dispatch 分开」拆 context，或者用 `useMemo` 包 value，
> 否则每次任意 state 变化所有消费者都会重渲染；第三步才是 `useReducer` 统一 action，
> 适合 action 数量多、状态转移复杂的场景。不建议为了「共享」直接上 Redux/Zustand。”

> **关于方案 B 的可选做法（AI 顺手给的一条建议）**：“另外建议把 `useTodos` 改成内部用
> Context 的 `TodosProvider`，让所有页面自动共享；同时把 ArchivePage 也接上
> localStorage，避免刷新后归档数据丢失、体验不一致。”

> **AI 对两次调用的举例说明**：“比如两个 `TodoForm` 组件各自调用 `useState('')` 输入框
> 内容也不会互相串，这是同一个道理。”

## 2. 审查结论（我的判断）

### ① 逻辑复用 vs 状态共享：AI 说对了主体，但漏了一个关键前提

AI 明确说了“不会共享、两次调用各有独立 state”，这一点和我提问前的独立判断一致。但它漏掉
了一个和本项目直接相关的前提：**`useTodos` 内部用了 `useCallback`，操作函数虽然身份稳定，
但每次调用创建的仍然是各自独立的闭包和 `todosRef`**；如果真要把 `useTodos` 改成“共享”，
不能靠多调几次 Hook，只能改状态所有权。AI 没有指出“Hook 的返回值是快照，不是引用”。

### ② 方案 A / B 的适用场景与是否过度推荐

- 方案 A（各页独立）：数据生命周期跟页面绑定，页面卸载就丢，适合演示页、草稿页、多实例表单。
  我们 `ArchivePage` 就是这一类（纯内存、刷新即清空）。
- 方案 B（状态提升 / Context）：适合“一页改、另一页立即看到”的跨页一致性需求，比如真正的
  归档流程（/todos 归档 → /archive 查看）。代价是数据所有权上移、持久化位置变化、Context
  value 稳定性问题。
- AI 总体上**没有**过度推荐 Context/Store，明确建议“现在不改”；但它顺手给的那条
  “把 `useTodos` 改成内部 Context 的 TodosProvider + ArchivePage 也接 localStorage”
  属于把演示页当正式页设计的过度工程。
