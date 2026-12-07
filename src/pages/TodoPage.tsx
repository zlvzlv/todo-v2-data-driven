import TodoApp from '../components/TodoApp';

/**
 * 待办页：直接复用 W12 的 TodoApp 作为页面主体。
 * state、localStorage 持久化都留在 TodoApp / storage.ts 里，本页只负责挂载，
 * 导航和主题由 App 外壳提供，所以离开本页时 TodoApp 会卸载、再进来时走惰性初始化从存储恢复。
 */
export default function TodoPage() {
  return (
    <section className="page page-todos">
      <TodoApp />
    </section>
  );
}
