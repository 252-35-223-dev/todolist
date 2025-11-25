import React, { useEffect, useState, useRef } from 'react'

const STORAGE_KEY = 'todos'

function useLocalStorageState(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch (e) {
      console.error('Failed reading localStorage', e)
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch (e) {
      console.error('Failed writing localStorage', e)
    }
  }, [key, state])

  return [state, setState]
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

export default function App() {
  const [todos, setTodos] = useLocalStorageState(STORAGE_KEY, [])
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('all') // all | active | completed
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function addTodo(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    const newTodo = { id: uid(), text: trimmed, completed: false }
    setTodos([newTodo, ...todos])
    setText('')
  }

  function toggleTodo(id) {
    setTodos(todos.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  function updateText(id, newText) {
    setTodos(todos.map(t => (t.id === id ? { ...t, text: newText } : t)))
  }

  function removeTodo(id) {
    setTodos(todos.filter(t => t.id !== id))
  }

  function clearCompleted() {
    setTodos(todos.filter(t => !t.completed))
  }

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  return (
    <div className="app">
      <header>
        <h1>Todo (localStorage)</h1>
      </header>

      <form onSubmit={addTodo} className="add-form">
        <input
          ref={inputRef}
          placeholder="What needs to be done?"
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      <section className="controls">
        <div className="filters">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
          <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>Active</button>
          <button className={filter === 'completed' ? 'active' : ''} onClick={() => setFilter('completed')}>Completed</button>
        </div>
        <div className="actions">
          <button onClick={clearCompleted}>Clear Completed</button>
        </div>
      </section>

      <ul className="todo-list">
        {filtered.length === 0 && <li className="empty">No todos</li>}
        {filtered.map(todo => (
          <li key={todo.id} className={todo.completed ? 'done' : ''}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            <EditableText value={todo.text} onSave={v => updateText(todo.id, v)} />
            <button className="del" onClick={() => removeTodo(todo.id)} title="Delete">×</button>
          </li>
        ))}
      </ul>

      <footer className="meta">
        <span>{todos.filter(t => !t.completed).length} items left</span>
        <span>{todos.length} total</span>
      </footer>
    </div>
  )
}

function EditableText({ value, onSave }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(value)
  const ref = useRef(null)

  useEffect(() => {
    setVal(value)
  }, [value])

  useEffect(() => {
    if (editing) ref.current?.focus()
  }, [editing])

  function submit() {
    const trimmed = val.trim()
    if (!trimmed) return
    onSave(trimmed)
    setEditing(false)
  }

  return editing ? (
    <input
      ref={ref}
      className="edit"
      value={val}
      onChange={e => setVal(e.target.value)}
      onBlur={submit}
      onKeyDown={e => {
        if (e.key === 'Enter') submit()
        if (e.key === 'Escape') {
          setVal(value)
          setEditing(false)
        }
      }}
    />
  ) : (
    <span className="text" onDoubleClick={() => setEditing(true)}>{value}</span>
  )
}
