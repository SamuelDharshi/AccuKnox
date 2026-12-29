import { describe, expect, it } from 'vitest';
import reducer, { applySelection, defaultState, removeWidget, reset } from './dashboardSlice';

const widgets = (state, id) => state.categories.find((c) => c.id === id).widgets;
const visibleIds = (state) =>
  state.categories.flatMap((c) => c.widgets.filter((w) => w.visible).map((w) => w.id));

describe('dashboard slice', () => {
  it('hides a removed widget but keeps it in the catalogue', () => {
    const state = reducer(defaultState(), removeWidget({ categoryId: 'cspm', widgetId: 'cloud-accounts' }));
    expect(visibleIds(state)).not.toContain('cloud-accounts');
    expect(widgets(state, 'cspm')).toHaveLength(2);
  });

  it('adds a new widget to the chosen category', () => {
    const start = defaultState();
    const state = reducer(
      start,
      applySelection({
        selected: visibleIds(start),
        added: [{ categoryId: 'cwpp', name: '  Runtime Events ', text: 'Hello' }],
      }),
    );
    expect(widgets(state, 'cwpp').at(-1)).toMatchObject({
      name: 'Runtime Events',
      text: 'Hello',
      type: 'text',
      visible: true,
    });
  });

  it('checks and unchecks widgets from the selection', () => {
    const state = reducer(defaultState(), applySelection({ selected: ['open-tickets'] }));
    expect(visibleIds(state)).toEqual(['open-tickets']);
  });

  it('resets to the JSON defaults', () => {
    const changed = reducer(defaultState(), applySelection({ selected: [] }));
    expect(reducer(changed, reset())).toEqual(defaultState());
  });
});
