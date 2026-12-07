import { Link } from 'react-router-dom';

/** 首页：只做介绍与入口，不持有任何 Todo 业务状态 */
export default function HomePage() {
  return (
    <section className="page page-home">
      <h1>Todo V4.0 RC</h1>
      <p className="lead">
        这是在 W12 React 版 Todo 上做的工程升级：业务组件不动，只把它放进一个带路由的应用外壳。
      </p>
      <ul className="feature-list">
        <li>3 个路由：<code>/</code> 首页、<code>/todos</code> 待办、<code>*</code> 兜底 404</li>
        <li>顶部导航用 NavLink，当前页高亮</li>
        <li>主题切换挂在应用外壳上，切页不重置</li>
        <li>Todo 数据仍在 localStorage，切页/刷新都能恢复</li>
      </ul>
      <Link className="cta-link" to="/todos">
        进入待办页面 →
      </Link>
    </section>
  );
}
