# CNAPP Dashboard

A dashboard built from JSON, where you can add, remove and search widgets.

React 19, Redux Toolkit, Three.js and Vite.

## Run locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/SamuelDharshi/AccuKnox.git
cd AccuKnox
npm install
npm run dev
```

Open the URL that Vite prints, usually http://localhost:5173.

| Command           | What it does                  |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start the development server  |
| `npm run build`   | Build into `dist/`            |
| `npm run preview` | Serve the built app           |
| `npm test`        | Run the store tests           |

## Using the dashboard

- **Add:** choose **Add Widget**, pick a category tab, enter a name and text, then **Confirm**.
- **Remove:** use the cross on a card, or uncheck it in the Add Widget panel. An **Undo** message follows a removal by cross.
- **Search:** the top bar filters the dashboard. The panel search covers all widgets, including hidden ones.
- **Reset:** the circular arrow restores the original JSON.

Your changes are saved in the browser's local storage.

## The JSON

[`src/data/dashboard.json`](src/data/dashboard.json) drives the page.

```json
{
  "categories": [
    {
      "id": "cspm",
      "name": "CSPM Executive Dashboard",
      "tab": "CSPM",
      "widgets": [
        { "id": "notes", "name": "Notes", "type": "text", "visible": true, "text": "Any text" }
      ]
    }
  ]
}
```

`type` is `donut`, `bar`, `empty` or `text`. A widget with `"visible": false` stays in the
Add Widget list but is not shown. Saved changes override the file, so choose **Reset**
after editing it.

## Project layout

```
src/
  data/        dashboard.json
  store/       Redux slice, persistence, tests
  components/  cards, charts, drawer, 3D scene
  App.jsx
```

## Notes

- All numbers are sample data, so the time range menu does not change them.
- Totals are the sum of their segments, except where the JSON sets `total`.
- Motion starts paused if your system asks for reduced motion.
