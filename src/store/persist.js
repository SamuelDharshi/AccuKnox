// Bump the version when the JSON shape changes so old saves are ignored.
const KEY = 'cnapp-dashboard:v1';

const isValid = (dashboard) =>
  Array.isArray(dashboard?.categories) &&
  dashboard.categories.every((c) => Array.isArray(c?.widgets));

export function load() {
  try {
    const dashboard = JSON.parse(localStorage.getItem(KEY));
    return isValid(dashboard) ? { dashboard } : undefined;
  } catch {
    return undefined;
  }
}

export function save({ dashboard }) {
  try {
    localStorage.setItem(KEY, JSON.stringify(dashboard));
  } catch {
    // Storage can be full or blocked; the app still works without it.
  }
}
