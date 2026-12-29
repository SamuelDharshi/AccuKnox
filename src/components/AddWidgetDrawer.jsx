import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { applySelection } from '../store/dashboardSlice';
import Icon from './Icon';

// Changes are held in local state until Confirm, so Cancel discards them.
export default function AddWidgetDrawer({ initialCategoryId, onClose }) {
  const dispatch = useDispatch();
  const categories = useSelector((s) => s.dashboard.categories);
  const dialog = useRef(null);
  const nameInput = useRef(null);

  const [activeId, setActiveId] = useState(initialCategoryId ?? categories[0].id);
  const [selected, setSelected] = useState(
    () => new Set(categories.flatMap((c) => c.widgets.filter((w) => w.visible).map((w) => w.id))),
  );
  const [added, setAdded] = useState([]);
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  const active = categories.find((c) => c.id === activeId);
  const catalogue = categories.flatMap((c) =>
    [...c.widgets, ...added.filter((w) => w.categoryId === c.id)].map((w) => ({ ...w, category: c })),
  );
  const q = query.trim().toLowerCase();
  // Searching looks across every category, otherwise show the active tab.
  const rows = catalogue.filter((w) =>
    q ? w.name.toLowerCase().includes(q) : w.category.id === activeId,
  );

  const toggle = (id) =>
    setSelected((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  // Returns the new widget, or null after showing why it could not be made.
  const readForm = () => {
    const trimmed = name.trim();
    let problem = '';
    if (!trimmed || !text.trim()) problem = 'Enter both a widget name and widget text.';
    else if (catalogue.some((w) => w.category.id === activeId && w.name.toLowerCase() === trimmed.toLowerCase()))
      problem = `${active.name} already has a widget with that name.`;
    setError(problem);
    if (problem) {
      nameInput.current.focus();
      return null;
    }
    return { categoryId: activeId, name: trimmed, text: text.trim() };
  };

  const stage = (event) => {
    event.preventDefault();
    const widget = readForm();
    if (!widget) return;
    // A temporary id; the store assigns the real one on Confirm.
    const id = `new-${added.length}`;
    setAdded([...added, { ...widget, id }]);
    setSelected((current) => new Set(current).add(id));
    setName('');
    setText('');
  };

  const confirm = () => {
    const pending = added.filter((w) => selected.has(w.id));
    if (name.trim() || text.trim()) {
      const widget = readForm();
      if (!widget) return;
      pending.push(widget);
    }
    dispatch(applySelection({ selected: [...selected], added: pending }));
    onClose();
  };

  return (
    <dialog ref={dialog} className="drawer" aria-labelledby="drawer-title" onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="drawer-panel">
        <header className="drawer-head">
          <h2 id="drawer-title">Add Widget</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>

        <div className="drawer-body">
          <p>Personalise your dashboard by adding the following widgets</p>

          <label className="field search">
            <span className="sr-only">Search all widgets</span>
            <Icon name="search" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search all widgets…" autoComplete="off" />
          </label>

          <div className="tabs" role="group" aria-label="Category">
            {categories.map((c) => (
              <button key={c.id} type="button" aria-pressed={c.id === activeId}
                onClick={() => { setActiveId(c.id); setError(''); }}>
                {c.tab}
              </button>
            ))}
          </div>

          <ul className="checklist">
            {rows.map((w) => (
              <li key={w.id}>
                <label>
                  <input type="checkbox" checked={selected.has(w.id)} onChange={() => toggle(w.id)} />
                  <span>{w.name}</span>
                  {q && <small>{w.category.tab}</small>}
                </label>
              </li>
            ))}
            {rows.length === 0 && <li className="muted">No widgets match “{query.trim()}”.</li>}
          </ul>

          <form className="new-widget" onSubmit={stage} noValidate>
            <h3>New Widget in {active.tab}</h3>
            <label>
              Widget name
              <input ref={nameInput} className="field" name="widget-name" value={name} maxLength={60}
                onChange={(e) => { setName(e.target.value); setError(''); }} autoComplete="off" />
            </label>
            <label>
              Widget text
              <textarea className="field" name="widget-text" rows={3} value={text} maxLength={280}
                onChange={(e) => { setText(e.target.value); setError(''); }} />
            </label>
            <p className="error" role="alert">{error}</p>
            <button type="submit" className="btn">
              <Icon name="plus" /> Add to List
            </button>
          </form>
        </div>

        <footer className="drawer-foot">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="button" className="btn primary" onClick={confirm}>Confirm</button>
        </footer>
      </div>
    </dialog>
  );
}
