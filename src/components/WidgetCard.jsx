import { Donut, StackedBar } from './Charts';
import Icon from './Icon';

function Body({ widget }) {
  switch (widget.type) {
    case 'donut':
      return <Donut segments={widget.segments} />;
    case 'bar':
      return <StackedBar segments={widget.segments} total={widget.total} unit={widget.unit} />;
    case 'empty':
      return (
        <div className="empty">
          <Icon name="chart" size={36} />
          <p>No graph data available</p>
        </div>
      );
    default:
      return <p className="widget-text">{widget.text}</p>;
  }
}

// Tilt the card towards the pointer. CSS variables avoid a React re-render per move.
function tilt(event) {
  if (event.pointerType !== 'mouse') return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--rx', `${((event.clientY - box.top) / box.height - 0.5) * -6}deg`);
  card.style.setProperty('--ry', `${((event.clientX - box.left) / box.width - 0.5) * 6}deg`);
}

function untilt(event) {
  event.currentTarget.style.removeProperty('--rx');
  event.currentTarget.style.removeProperty('--ry');
}

export default function WidgetCard({ widget, onRemove }) {
  return (
    <article className="card" onPointerMove={tilt} onPointerLeave={untilt}>
      <header>
        <h3>{widget.name}</h3>
        <button type="button" className="icon-btn" onClick={onRemove} aria-label={`Remove ${widget.name}`}>
          <Icon name="close" />
        </button>
      </header>
      <Body widget={widget} />
    </article>
  );
}
