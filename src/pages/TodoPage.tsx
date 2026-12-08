import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  MAX_TEXT_LENGTH,
  filterTodos,
  type Todo,
  type TodoFilter,
} from '../todo';
import { STORAGE_VERSION, readSnapshot, writeSnapshot, type TodoSnapshot } from '../storage';
import { useTodos } from '../hooks/useTodos';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';
import ThemeStatus from '../components/ThemeStatus';
import ThemeToggle from '../components/ThemeToggle';

const STORAGE_KEY = 'todo-app-v3';
const LEGACY_STORAGE_KEY = 'todo-app-v2';

const FILTER_OPTIONS: readonly { readonly value: TodoFilter; readonly label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' },
];

interface StartupState {
  readonly todos: readonly Todo[];
  readonly filter: TodoFilter;
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch (error: unknown) {
    console.error('[Todo] 读取存储失败', error);
    return null;
  }
}

function persist(snapshot: TodoSnapshot): void {
  try {
    localStorage.setItem(STORAGE_KEY, writeSnapshot(snapshot));
  } catch (error: unknown) {
    console.error('[Todo] 保存失败', error);
  }
}

/** 惰性初始化用：只在组件首次渲染时读一次存储；读不到或坏数据就回空状态 */
function loadInitialState(): StartupState {
  const raw = readStorage(STORAGE_KEY) ?? readStorage(LEGACY_STORAGE_KEY);
  const result = readSnapshot(raw);
  if (!result.ok) {
    return { todos: [], filter: 'all' };
  }
  return { todos: result.snapshot.todos, filter: result.snapshot.filter };
}

/**
 * 待办页：W14 之后它成了「容器」——增删改逻辑在 useTodos 里，持久化仍留在本页。
 * 页面自己只保留三样东西：启动时的惰性初始状态、筛选条件、以及提示文案。
 */
export default function TodoPage() {
  const [initial] = useState<StartupState>(() => loadInitialState());
  const { todos, addTodo, toggleTodo, removeTodo, editTodo, findTodo } = useTodos(initial.todos);
  const [filter, setFilter] = useState<TodoFilter>(initial.filter);
  const [message, setMessage] = useState('');

  useEffect(() => {
    persist({ version: STORAGE_VERSION, todos, filter });
  }, [todos, filter]);

  // useMemo 缓存过滤结果：只有 todos / filter 变了才重新过滤
  const visibleTodos = useMemo(() => filterTodos(todos, filter), [todos, filter]);
  // 计数是 O(n) 的简单计算（本项目 n 只有个位数），没必要再包一层 useMemo
  const activeCount = todos.filter((todo) => !todo.completed).length;

  // 页面对 Hook 的操作函数再包一层，是为了加「提示文案」这层 UI 逻辑；
  // 依赖数组里只放 Hook 给的稳定函数，所以这两层包装身份也稳定。
  const handleAdd = useCallback(
    (rawText: string): boolean => {
      const outcome = addTodo(rawText);
      if (!outcome.ok) {
        setMessage(
          outcome.reason === 'too-long'
            ? `单条内容不能超过 ${MAX_TEXT_LENGTH} 字`
            : '请输入内容后再添加',
        );
        return false;
      }
      setMessage('');
      return true;
    },
    [addTodo],
  );

  const handleEdit = useCallback(
    (id: number): void => {
      const target = findTodo(id);
      if (target === undefined) return;
      const newText = window.prompt('修改任务内容：', target.text);
      if (newText === null) return;
      const outcome = editTodo(id, newText);
      if (!outcome.ok) {
        setMessage(
          outcome.reason === 'too-long' ? `单条内容不能超过 ${MAX_TEXT_LENGTH} 字` : '内容不能为空',
        );
        return;
      }
      setMessage('');
    },
    [editTodo, findTodo],
  );

  return (
    <section className="page page-todos">
      <div className="todo-app">
        <header className="app-header">
          <h1>Todo V4.0</h1>
          <ThemeToggle />
        </header>
        <TodoForm message={message} onAdd={handleAdd} />
        <nav className="filter-row" aria-label="筛选">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={option.value === filter ? 'active' : ''}
              onClick={() => {
                setFilter(option.value);
              }}
            >
              {option.label}
            </button>
          ))}
        </nav>
        <p className="summary">
          共 {todos.length} 条，未完成 {activeCount} 条
          <ThemeStatus />
        </p>
        <TodoList
          todos={visibleTodos}
          onToggle={toggleTodo}
          onRemove={removeTodo}
          onEdit={handleEdit}
        />
      </div>
    </section>
  );
}
