import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import WidgetCard from './WidgetCard';

// Fade the section in the first time it scrolls into view.
function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, shown];
}

export default function Category({ category, widgets, showAdd, onAdd, onRemove }) {
  const [ref, shown] = useReveal();
  return (
    <section ref={ref} id={category.id} className={`category${shown ? ' shown' : ''}`}
      aria-labelledby={`${category.id}-title`}>
      <h2 id={`${category.id}-title`}>{category.name}</h2>
      <div className="grid">
        {widgets.map((widget) => (
          <WidgetCard key={widget.id} widget={widget} onRemove={() => onRemove(category.id, widget)} />
        ))}
        {showAdd && (
          <div className="card add-card">
            <button type="button" className="btn" onClick={() => onAdd(category.id)}>
              <Icon name="plus" /> Add Widget
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
