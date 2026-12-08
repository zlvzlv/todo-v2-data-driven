import { memo } from 'react';
import type { Todo } from '../todo';

export interface TodoItemProps {
  readonly todo: Todo;
  readonly onToggle: (id: number) => void;
  readonly onRemove: (id: number) => void;
  readonly onEdit: (id: number) => void;
}

/** 单条待办：只接收数据 + 回调，不碰父组件状态 */
function TodoItem({ todo, onToggle, onRemove, onEdit }: TodoItemProps) {
  return (
    <li className={todo.completed ? 'todo-item completed' : 'todo-item'}>
      <input
        type="checkbox"
        checked={todo.completed}
        aria-label="切换完成状态"
        onChange={() => {
          onToggle(todo.id);
        }}
      />
      <span className="todo-text">{todo.text}</span>
      <button
        type="button"
        className="edit-btn"
        onClick={() => {
          onEdit(todo.id);
        }}
      >
        编辑
      </button>
      <button
        type="button"
        className="delete-btn"
        aria-label="删除这条待办"
        onClick={() => {
          onRemove(todo.id);
        }}
      >
        删除
      </button>
    </li>
  );
}

/**
 * React.memo：对 props 做浅比较。todo 在不可变更新里只有被改的那条会换新对象，
 * 其余条目引用不变；只要回调也不再每次换身份，没变化的条目就能整段跳过重渲染。
 * memo 是「组件包装器」，不是 Hook：它不需要在函数组件内部按调用顺序执行，也不参与 hooks 链表。
 */
export default memo(TodoItem);
