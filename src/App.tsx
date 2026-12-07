import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import TodoPage from './pages/TodoPage';

/** 顶部导航：NavLink 的 isActive 回调给当前页加 active class */
function AppNav() {
  return (
    <nav className="app-nav" aria-label="主导航">
      <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
        首页
      </NavLink>
      <NavLink
        to="/todos"
        className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
      >
        待办
      </NavLink>
    </nav>
  );
}

/**
 * 应用外壳：BrowserRouter 包住 Routes，三个路由分别是首页、待办页和 * 兜底。
 * ThemeProvider 在 main.tsx 里包住 App，所以切路由时 Provider 不卸载、主题不重置。
 */
export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <AppNav />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/todos" element={<TodoPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
