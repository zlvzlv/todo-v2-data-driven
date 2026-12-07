import { Link } from 'react-router-dom';

/** 兜底页：path="*" 命中时显示，给一条回首页的出口 */
export default function NotFoundPage() {
  return (
    <section className="page page-404">
      <p className="status-code">404</p>
      <h1>这个页面不存在</h1>
      <p className="lead">当前地址没有匹配的路由，可能是手输 URL 或点了过期链接。</p>
      <Link className="cta-link" to="/">
        ← 回到首页
      </Link>
    </section>
  );
}
