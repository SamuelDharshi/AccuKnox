import { createSlice, nanoid } from '@reduxjs/toolkit';
import defaults from '../data/dashboard.json';

export const defaultState = () => structuredClone(defaults);

const findCategory = (state, id) => state.categories.find((c) => c.id === id);

const setVisible = (state, { categoryId, widgetId }, visible) => {
  const widget = findCategory(state, categoryId)?.widgets.find((w) => w.id === widgetId);
  if (widget) widget.visible = visible;
};

const slice = createSlice({
  name: 'dashboard',
  initialState: defaultState,
  reducers: {
    removeWidget: (state, { payload }) => setVisible(state, payload, false),

    // Applies the drawer's checkbox selection and any newly created widgets.
    applySelection: {
      reducer(state, { payload: { selected, added } }) {
        const ids = new Set(selected);
        state.categories.forEach((category) => {
          category.widgets.forEach((widget) => {
            widget.visible = ids.has(widget.id);
          });
        });
        added.forEach(({ categoryId, ...widget }) => {
          findCategory(state, categoryId)?.widgets.push(widget);
        });
      },
      prepare: ({ selected, added = [] }) => ({
        payload: {
          selected,
          added: added.map(({ categoryId, name, text }) => ({
            categoryId,
            id: nanoid(),
            name: name.trim(),
            text: text.trim(),
            type: 'text',
            visible: true,
          })),
        },
      }),
    },

    restore: (_, { payload }) => payload,
    reset: () => defaultState(),
  },
});

export const { removeWidget, applySelection, restore, reset } = slice.actions;
export default slice.reducer;
