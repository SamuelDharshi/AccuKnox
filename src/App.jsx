import { lazy, Suspense, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AddWidgetDrawer from './components/AddWidgetDrawer';
import Category from './components/Category';
import Icon from './components/Icon';
import { removeWidget, reset, restore } from './store/dashboardSlice';

// Three.js is large, so load it after the dashboard itself.
const Scene = lazy(() => import('./components/Scene'));

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const dispatch = useDispatch();
  const dashboard = useSelector((s) => s.dashboard);
  const [drawer, setDrawer] = useState(null); // { categoryId } while open
  const [query, setQuery] = useState('');
  const [undo, setUndo] = useState(null); // { message, snapshot }
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!undo) return undefined;
    const timer = setTimeout(() => setUndo(null), 8000);
    return () => clearTimeout(timer);
  }, [undo]);

  const q = query.trim().toLowerCase();
  const sections = dashboard.categories
    .map((category) => ({
      category,
      widgets: category.widgets.filter(
        (w) => w.visible && (!q || `${w.name} ${w.text ?? ''}`.toLowerCase().includes(q)),
      ),
    }))
    .filter((section) => !q || section.widgets.length > 0);

  const remove = (categoryId, widget) => {
    setUndo({ message: `Removed ${widget.name}`, snapshot: dashboard });
    dispatch(removeWidget({ categoryId, widgetId: widget.id }));
  };

  const search = (value) => {
    setQuery(value);
    // Bring the results into view when typing from higher up the page.
    if (value) document.getElementById('dashboard').scrollIntoView();
  };

  return (
    <>
      <Suspense fallback={null}>
        <Scene paused={paused} />
      </Suspense>
      <a className="skip" href="#dashboard">Skip to Dashboard</a>

      <header className="hero" id="top">
        <nav className="hero-nav" aria-label="Categories">
          <span className="brand" translate="no">
            <img src="/logo.svg" alt="" width="32" height="32" /> CNAPP
          </span>
          {dashboard.categories.map((c) => (
            <a key={c.id} href={`#${c.id}`}>{c.tab}</a>
          ))}
        </nav>
        <div className="hero-copy">
          <h1>Your cloud, at a glance.</h1>
          <a className="btn primary" href="#dashboard">Open Dashboard</a>
        </div>
      </header>

      {/* inert keeps the hidden bar out of the tab order */}
      <div className={`navbar${scrolled ? ' visible' : ''}`} inert={!scrolled}>
        <a href="#top" className="brand" aria-label="Back to top">
          <img src="/logo.svg" alt="" width="28" height="28" />
        </a>
        <p className="crumbs">Home <span aria-hidden="true">›</span> <strong>Dashboard V2</strong></p>
        <label className="field search">
          <span className="sr-only">Search widgets</span>
          <Icon name="search" />
          <input type="search" value={query} onChange={(e) => search(e.target.value)}
            placeholder="Search widgets…" autoComplete="off" />
        </label>
      </div>

      <main id="dashboard">
        <div className="toolbar">
          <h2>CNAPP Dashboard</h2>
          <button type="button" className="btn" onClick={() => setDrawer({})}>
            Add Widget <Icon name="plus" />
          </button>
          <button type="button" className="btn" aria-label="Reset dashboard" title="Reset dashboard"
            onClick={() => {
              setUndo({ message: 'Dashboard reset', snapshot: dashboard });
              dispatch(reset());
            }}>
            <Icon name="reset" />
          </button>
          <select className="btn" aria-label="Time range" defaultValue="2">
            <option value="2">Last 2 days</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
        </div>

        {sections.map(({ category, widgets }) => (
          <Category key={category.id} category={category} widgets={widgets} showAdd={!q}
            onAdd={(categoryId) => setDrawer({ categoryId })} onRemove={remove} />
        ))}
        {sections.length === 0 && <p className="no-results">No widgets match “{query.trim()}”.</p>}

        <footer className="footer" translate="no" aria-hidden="true">CNAPP</footer>
      </main>

      <button type="button" className="motion-toggle btn" onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Play motion' : 'Pause motion'} title={paused ? 'Play motion' : 'Pause motion'}>
        <Icon name={paused ? 'play' : 'pause'} />
      </button>

      <div className="toast-region" aria-live="polite">
        {undo && (
          <div className="toast">
            {undo.message}
            <button type="button" onClick={() => { dispatch(restore(undo.snapshot)); setUndo(null); }}>
              Undo
            </button>
          </div>
        )}
      </div>

      {drawer && <AddWidgetDrawer initialCategoryId={drawer.categoryId} onClose={() => setDrawer(null)} />}
    </>
  );
}
