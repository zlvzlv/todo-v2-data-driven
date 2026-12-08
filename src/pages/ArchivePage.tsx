import { useState } from 'react';
import { MAX_TEXT_LENGTH, type Todo } from '../todo';
import { useTodos } from '../hooks/useTodos';

/**
 * 归档演示页（最小实现）：不接路由参数、不做真实归档流程，只验证一件事——
 * 与 TodoPage 调用同一个 useTodos，两页的 todos 是两份互相独立的内存状态。
 * 这里刻意不接 localStorage：刷新本页就回到空列表，数据只活在组件里。
 */
const DEMO_ARCHIVED: readonly Todo[] = [
  { id: 1, text: '示例：上季度已归档的任务', completed: true },
];

export default function ArchivePage() {
  const { todos, addTodo, toggleTodo, removeTodo } = useTodos(DEMO_ARCHIVED);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');

  const submit = (): void => {
    const outcome = addTodo(text);
    if (!outcome.ok) {
      setMessage(
        outcome.reason === 'too-long'
          ? `单条内容不能超过 ${MAX_TEXT_LENGTH} 字`
          : '请输入内容后再添加',
      );
      return;
    }
    setText('');
    setMessage('');
  };

  return (
    <section className="page page-archive">
      <h1>归档演示页</h1>
      <p className="lead">
        本页与 /todos 调用同一个 useTodos Hook，但各页的 state 互相独立：这里不接 localStorage，
        刷新就清空；/todos 的任务也不会出现在这里。
      </p>
      <div className="input-row">
        <input
          id="archive-input"
          type="text"
          maxLength={100}
          placeholder="输入一条归档演示任务"
          aria-label="归档演示任务"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (event.key === 'Enter') submit();
          }}
        />
        <button id="archive-add-btn" type="button" onClick={submit}>
          加入归档
        </button>
      </div>
      <p id="archive-message" role="status" aria-live="polite">
        {message}
      </p>
      <ul id="archive-list">
        {todos.map((todo) => (
          <li key={todo.id} className={todo.completed ? 'todo-item completed' : 'todo-item'}>
            <input
              type="checkbox"
              checked={todo.completed}
              aria-label="切换归档完成状态"
              onChange={() => {
                toggleTodo(todo.id);
              }}
            />
            <span className="todo-text">{todo.text}</span>
            <button
              type="button"
              className="delete-btn"
              onClick={() => {
                removeTodo(todo.id);
              }}
            >
              移除
            </button>
          </li>
        ))}
      </ul>
      {todos.length === 0 ? <p className="empty-state">本页还没有任何任务</p> : null}
      <p className="summary">本页共 {todos.length} 条（仅内存，刷新即清空）</p>
    </section>
  );
}
