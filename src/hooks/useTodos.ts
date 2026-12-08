/**
 * W14：把 Todo 的「增删改」状态逻辑从页面组件里抽出来，做成一个可复用的自定义 Hook。
 *
 * 三条边界：
 * 1) 只负责内存状态：不读 localStorage、不写 localStorage，持久化仍由页面决定
 *    （TodoPage 用 useEffect 写存储；ArchivePage 纯内存，刷新就清空）。
 * 2) 对外只暴露数据 + 操作函数，页面拿不到 setTodos，避免页面绕过校验直接改数组。
 * 3) 操作函数一律用函数式更新 setTodos((prev) => ...)，依赖上一份状态而不是闭包里的
 *    todos，这样不会出现「连点两次只生效一次」的过期闭包问题。
 */
import { useState } from 'react';
import {
  addTodo as addTodoToList,
  nextId,
  removeTodo as removeTodoFromList,
  toggleTodo as toggleTodoInList,
  updateTodo as updateTodoInList,
  type FailureReason,
  type Todo,
} from '../todo';

/** 新增的结果：页面据此决定提示文案，Hook 本身不做提示 */
export type AddOutcome =
  | { readonly ok: true; readonly todo: Todo }
  | { readonly ok: false; readonly reason: FailureReason };

/** 编辑结果：不需要新对象，成功与否就够了 */
export type EditOutcome =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: FailureReason };

export interface UseTodosApi {
  readonly todos: readonly Todo[];
  readonly addTodo: (rawText: string) => AddOutcome;
  readonly toggleTodo: (id: number) => void;
  readonly removeTodo: (id: number) => void;
  readonly editTodo: (id: number, rawText: string) => EditOutcome;
}

const EMPTY_TODOS: readonly Todo[] = [];

export function useTodos(initialTodos: readonly Todo[] = EMPTY_TODOS): UseTodosApi {
  const [todos, setTodos] = useState<readonly Todo[]>(initialTodos);

  const addTodo = (rawText: string): AddOutcome => {
    // 新 id 要按「上一份状态」来算，所以校验和计算都放进 updater 里做；
    // updater 必须是纯函数，这里只把结果写到闭包变量上（同一个 prev 重复调用结果相同）。
    let outcome: AddOutcome = { ok: false, reason: 'empty' };
    setTodos((prev) => {
      const result = addTodoToList(prev, rawText, nextId(prev));
      if (!result.ok) {
        outcome = { ok: false, reason: result.reason };
        return prev;
      }
      outcome = { ok: true, todo: result.todo };
      return result.todos;
    });
    return outcome;
  };

  const toggleTodo = (id: number): void => {
    setTodos((prev) => toggleTodoInList(prev, id));
  };

  const removeTodo = (id: number): void => {
    setTodos((prev) => removeTodoFromList(prev, id));
  };

  // 模板只要求 add / toggle / remove；edit 是 TodoPage 原本就有的功能，
  // 页面既然拿不到 setTodos，改文本也只能由 Hook 提供，否则就得把状态搬回页面。
  const editTodo = (id: number, rawText: string): EditOutcome => {
    let outcome: EditOutcome = { ok: false, reason: 'not-found' };
    setTodos((prev) => {
      const result = updateTodoInList(prev, id, rawText);
      if (!result.ok) {
        outcome = { ok: false, reason: result.reason };
        return prev;
      }
      outcome = { ok: true };
      return result.todos;
    });
    return outcome;
  };

  return { todos, addTodo, toggleTodo, removeTodo, editTodo };
}
