import { Link } from 'react-router-dom';

/** 首页：只做介绍与入口，不持有任何 Todo 业务状态 */
export default function HomePage() {
  return (
    <section className="page page-home">
      <h1>Todo V4.0</h1>
      <p className="lead">
        这是在 W12 React 版 + W13 路由外壳上做的正式版收尾：把增删改逻辑抽成自定义 Hook，
        用最小演示页验证状态独立，再动手测量重渲染、按需优化。
      </p>
      <ul className="feature-list">
        <li>
          4 个路由：<code>/</code> 首页、<code>/todos</code> 待办、<code>/archive</code> 归档演示、
          <code>*</code> 兜底 404
        </li>
        <li>
          增删改逻辑在自定义 Hook <code>src/hooks/useTodos.ts</code> 里，两个页面各调一次、状态各自独立
        </li>
        <li>TodoItem 用 React.memo，Hook 内的操作函数用 useCallback，过滤结果用 useMemo</li>
        <li>持久化仍留在页面（TodoPage 写 localStorage），Hook 只管内存状态</li>
      </ul>
      <Link className="cta-link" to="/todos">
        进入待办页面 →
      </Link>
    </section>
  );
}
