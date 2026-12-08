/**
 * W14：把 Todo 的「增删改」状态逻辑从页面组件里抽出来，做成一个可复用的自定义 Hook。
 *
 * 四条边界：
 * 1) 只负责内存状态：不读 localStorage、不写 localStorage，持久化仍由页面决定
 *    （TodoPage 用 useEffect 写存储；ArchivePage 纯内存，刷新就清空）。
 * 2) 对外只暴露数据 + 操作函数，页面拿不到 setTodos，避免页面绕过校验直接改数组。
 * 3) 操作函数一律用函数式更新 setTodos((prev) => ...)，依赖上一份状态而不是闭包里的
 *    todos，这样既不会出现「连点两次只生效一次」的过期闭包，也让 useCallback 的依赖
 *    数组可以诚实留空 —— 它们真的不依赖任何会变的外部值。
 * 4) 操作函数全部用 useCallback 包住：身份稳定，配合 React.memo(TodoItem) 才能让
 *    没变化的条目真正跳过重渲染。useCallback 必须在 Hook 内部完成，因为页面拿不到
 *    setTodos，页面自己也包不出稳定身份的操作函数。
 * 5) addTodo / editTodo 的返回值必须「同步可算」：失败原因（空/超长/找不到）只依赖
 *    入参和当前数据快照，不能依赖 updater 何时执行（实测 updater 在调用返回后才跑）。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addTodo as addTodoToList,
  checkText,
  nextId,
  removeTodo as removeTodoFromList,
  toggleTodo as toggleTodoInList,
  updateTodo as updateTodoInList,
  type FailureReason,
  type Todo,
} from '../todo';

/** 新增的结果：页面据此决定提示文案，Hook 本身不做提示 */
export type AddOutcome =
  | { readonly ok: true }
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
  /** 读当前状态用于 UI（例如编辑弹窗要拿默认文本），不参与状态更新 */
  readonly findTodo: (id: number) => Todo | undefined;
}

const EMPTY_TODOS: readonly Todo[] = [];

export function useTodos(initialTodos: readonly Todo[] = EMPTY_TODOS): UseTodosApi {
  const [todos, setTodos] = useState<readonly Todo[]>(initialTodos);

  // 给 findTodo 用的「最新状态」引用：如果用 todos 做依赖，findTodo 会随每次状态
  // 变化换身份，页面里基于它的回调也跟着变，React.memo 就又白做了。
  const todosRef = useRef<readonly Todo[]>(initialTodos);
  useEffect(() => {
    todosRef.current = todos;
  }, [todos]);

  const addTodo = useCallback((rawText: string): AddOutcome => {
    // 结果必须同步返回：文本校验只依赖 rawText 本身（空/超长），先校验、失败立刻返回；
    // 成功时列表更新仍走函数式更新，新 id 在 updater 里按上一份 state 算。
    // 不能像第一版那样把结果写在 updater 的闭包变量里再 return：实测 updater 会在
    // addTodo 返回之后才执行（StrictMode 下还会执行两次），调用方拿到的永远是默认失败值。
    const checked = checkText(rawText);
    if (!checked.ok) {
      return { ok: false, reason: checked.reason };
    }
    setTodos((prev) => {
      const result = addTodoToList(prev, rawText, nextId(prev));
      return result.ok ? result.todos : prev;
    });
    return { ok: true };
  }, []);

  const toggleTodo = useCallback((id: number): void => {
    setTodos((prev) => toggleTodoInList(prev, id));
  }, []);

  const removeTodo = useCallback((id: number): void => {
    setTodos((prev) => removeTodoFromList(prev, id));
  }, []);

  // 模板只要求 add / toggle / remove；edit 是 TodoPage 原本就有的功能，
  // 页面既然拿不到 setTodos，改文本也只能由 Hook 提供，否则就得把状态搬回页面。
  const editTodo = useCallback((id: number, rawText: string): EditOutcome => {
    const checked = checkText(rawText);
    if (!checked.ok) {
      return { ok: false, reason: checked.reason };
    }
    if (todosRef.current.every((todo) => todo.id !== id)) {
      return { ok: false, reason: 'not-found' };
    }
    setTodos((prev) => {
      const result = updateTodoInList(prev, id, rawText);
      return result.ok ? result.todos : prev;
    });
    return { ok: true };
  }, []);

  const findTodo = useCallback(
    (id: number): Todo | undefined => todosRef.current.find((todo) => todo.id === id),
    [],
  );

  return { todos, addTodo, toggleTodo, removeTodo, editTodo, findTodo };
}
