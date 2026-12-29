<p align="center">
  <img src="public/logo.svg" alt="CNAPP Dashboard logo" width="96" height="96">
</p>

<h1 align="center">CNAPP Dashboard</h1>

<p align="center">
  A cloud security dashboard built from JSON, with widgets you can add, remove and search.
</p>

<p align="center">
  <a href="https://accuknox-pi.vercel.app"><strong>Open the live app</strong></a>
</p>

![Dashboard with CSPM and CWPP widget categories](docs/dashboard.png)

| Start screen | Add Widget panel |
| ------------ | ---------------- |
| ![Start screen with a 3D mountain valley](docs/hero.png) | ![Add Widget panel open beside the dashboard](docs/add-widget.png) |

## Contents

- [The idea](#the-idea)
- [Features](#features)
- [How to use the app](#how-to-use-the-app)
- [App flow](#app-flow)
- [Sequence diagram](#sequence-diagram)
- [The JSON](#the-json)
- [Architecture](#architecture)
- [Run locally](#run-locally)
- [Deployment](#deployment)

## The idea

A CNAPP (Cloud-Native Application Protection Platform) watches several things at once:
cloud accounts, running workloads and container images. Different people care about
different numbers, so one fixed page does not suit everyone.

This app treats the dashboard as **data**:

- A **category** is a section of the page, such as *CSPM Executive Dashboard*.
- A **widget** is a card inside a category, such as *Cloud Accounts*.
- One JSON file lists both. The page draws whatever the JSON says.

Adding or removing a widget changes the data, and the page follows.

```
   dashboard.json              Redux store                  Screen
  +----------------+        +----------------+        +------------------+
  | categories     |  load  | categories     | render |  CSPM            |
  |   widgets      | -----> |   widgets      | -----> |  [card] [card]   |
  |     visible    |        |     visible    |        |  CWPP            |
  +----------------+        +----------------+        |  [card] [card]   |
                               ^          |           +------------------+
                               |          | save               |
                       restore |          v                    | click
                            +----------------+                 |
                            |  localStorage  |                 |
                            +----------------+                 |
                               ^                               |
                               +----------- actions -----------+
```

## Features

| Feature | What you get |
| ------- | ------------ |
| JSON-driven layout | Categories and widgets come from one file |
| Add widgets | Give a name and text, and it joins the chosen category |
| Remove widgets | Use the cross on a card, or uncheck it in the panel |
| Search | Filter the page, or search every widget in the panel |
| Undo | Restore after a removal by cross, or after a reset |
| Saved layout | Changes survive a page reload |
| Charts | Donut and stacked bar charts drawn with SVG and CSS |
| 3D scene | A Three.js valley whose camera moves as you scroll |
| Accessibility | Keyboard support, visible focus, reduced motion and a pause button |

## How to use the app

### 1. Open the dashboard

Choose **Open Dashboard**, scroll down, or pick a category name at the top.
The top bar with search appears once you leave the start screen.

```
+--------------------------------------------------------------+
| (logo)  Home > Dashboard V2           [ Search widgets...  ] |  top bar
+--------------------------------------------------------------+
| CNAPP Dashboard       [Add Widget +] [Reset] [Last 2 days v] |  toolbar
+--------------------------------------------------------------+
| CSPM Executive Dashboard                                     |
|  +----------------+  +----------------+  +----------------+  |
|  | Cloud        x |  | Risk         x |  |                |  |
|  |   ( 4 )        |  |   ( 9,659 )    |  |  + Add Widget  |  |
|  +----------------+  +----------------+  +----------------+  |
+--------------------------------------------------------------+
| CWPP Dashboard                                               |
|  +----------------+  +----------------+  +----------------+  |
|  | Namespace    x |  | Workload     x |  |  + Add Widget  |  |
|  +----------------+  +----------------+  +----------------+  |
+--------------------------------------------------------------+
```

### 2. Add a widget

1. Choose **+ Add Widget** inside a category, or **Add Widget +** in the toolbar.
2. Pick a category tab: CSPM, CWPP, Image or Ticket.
3. Fill in **Widget name** and **Widget text**.
4. Choose **Confirm**. To create several first, choose **Add to List** after each one.

```
                              +---------------------------------+
                              | Add Widget                    x |
                              +---------------------------------+
                              | [ Search all widgets...       ] |
                              |  CSPM   CWPP   Image   Ticket   |
                              |         ----                    |
                              | [x] Top 5 Namespace Alerts      |
                              | [x] Workload Alerts             |
                              |                                 |
                              | New Widget in CWPP              |
                              | Name [ Runtime Events         ] |
                              | Text [ Random text            ] |
                              |          [ + Add to List ]      |
                              +---------------------------------+
                              |           [Cancel]  [Confirm]   |
                              +---------------------------------+
```

A name and text are both required, and a name can appear only once in a category.

Nothing changes until you choose **Confirm**. **Cancel**, the cross, `Esc` or a click
outside the panel throws the changes away.

### 3. Remove a widget

There are two ways.

```
   Way A: from the card                 Way B: from the panel

   +------------------+                 [ ] Cloud Accounts   <- uncheck
   | Cloud Accounts x | <- click                 |
   +------------------+                          v
            |                                [Confirm]
            v                                    |
   +-----------------------------+               v
   | Removed Cloud Accounts Undo |        card leaves the page
   +-----------------------------+
```

A removed widget stays in the panel list, so you can check it again later.
The **Undo** message stays for 8 seconds.

### 4. Search

- **Top bar:** filters the cards on the page by name or widget text.
- **Panel:** searches the names of all widgets in all categories, including hidden ones.

```
  Search widgets: [ image ]

  CSPM Executive Dashboard   (no match, hidden)
  CWPP Dashboard             (no match, hidden)
  Registry Scan
     [ Image Risk Assessment ]   [ Image Security Issues ]
```

### 5. Reset, motion and keyboard

- **Reset** (circular arrow) restores the original JSON.
- **Pause** (bottom right) freezes the 3D scene.
- `Tab` moves between controls, `Enter` or `Space` presses them, and `Esc` closes the panel.

## App flow

```
                      +----------------+
                      |  Start screen  |
                      +-------+--------+
                              | scroll / Open Dashboard
                              v
          +-------------------------------------------+
          |                Dashboard                  |<-----------+
          +----+-------------+---------------+--------+            |
               |             |               |                     |
          type in search   click x      click Add Widget           |
               |             |               |                     |
               v             v               v                     |
          +---------+   +---------+    +-----------+               |
          | filtered|   | removed |    |   panel   |--- Cancel ----+
          |  cards  |   | + Undo  |    +-----+-----+               |
          +----+----+   +----+----+          |                     |
               |             |             Confirm                 |
               |             |               |                     |
               +-------------+---------------+---------------------+
```

## Sequence diagram

Adding a widget:

```mermaid
sequenceDiagram
    actor User
    participant Page as Dashboard
    participant Panel as Add Widget panel
    participant Store as Redux store
    participant Disk as localStorage

    User->>Page: Choose + Add Widget
    Page->>Panel: Open on that category
    User->>Panel: Enter name and text
    User->>Panel: Choose Confirm
    Panel->>Panel: Check the input
    Panel->>Store: applySelection(selected, added)
    Store->>Disk: Save the layout
    Store-->>Page: New state
    Page-->>User: Show the new card
```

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

| `type` | Card shows | Extra fields |
| ------ | ---------- | ------------ |
| `donut` | Ring chart with a total | `segments`: `label`, `value`, `color` |
| `bar` | Stacked bar | `segments`, `unit`, optional `total` |
| `empty` | "No graph data available" | none |
| `text` | Plain text | `text` |

A widget with `"visible": false` is listed in the panel but not shown on the page.
Saved changes override the file, so choose **Reset** after editing it.

## Architecture

Built with React 19, Redux Toolkit, Three.js and Vite.

```
  main.jsx
    |  Provider (Redux store)
    v
  App.jsx --------------------------------------------+
    |                |                 |              |
    v                v                 v              v
  Scene.jsx      Category.jsx   AddWidgetDrawer.jsx  top bar,
  (3D, lazy)         |                 |             toolbar, toast
                     v                 |
               WidgetCard.jsx          |
                     |                 |
                     v                 v
                 Charts.jsx      dashboardSlice.js
```

| Store action | Effect |
| ------------ | ------ |
| `removeWidget` | Hides one widget |
| `applySelection` | Applies the panel's checkboxes and new widgets |
| `restore` | Brings back the state saved for Undo |
| `reset` | Returns to the JSON defaults |

```
src/
  data/        dashboard.json
  store/       Redux slice, persistence, tests
  components/  cards, charts, panel, 3D scene
  App.jsx      page layout
  styles.css   all styles
public/        logo.svg
docs/          screenshots
```

## Run locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/SamuelDharshi/AccuKnox.git
cd AccuKnox
npm install
npm run dev
```

Open the URL that Vite prints, usually http://localhost:5173.

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Start the development server |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve the built app |
| `npm test` | Run the store tests |

## Deployment

The app is hosted on Vercel at https://accuknox-pi.vercel.app. It is a static Vite build,
so it needs no server or environment variables. The Vercel project is connected to this
repository, so a push to `main` deploys it.

## Notes

- All numbers are sample data, so the time range menu does not change them.
- Donut totals are the sum of their segments.
- Motion starts paused if your system asks for reduced motion.
