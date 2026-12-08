# How the to-do list saves and loads tasks

The app keeps its tasks in a JavaScript array. Each task has a unique `id`, its `text`, and a `done` value. Adding, completing or deleting a task changes the array. `save()` converts the array to JSON with `JSON.stringify()` and writes it to `localStorage` under `interncircle-todo-tasks-v1`.

On page load, `load()` reads the saved string, parses it with `JSON.parse()` inside `try/catch`, and checks the shape of each record. A missing or unreadable value starts an empty list. If an array contains a mix of valid and damaged records, the app keeps the valid tasks. `render()` rebuilds the rows and the remaining count from the array, using `textContent` for task text.

Tasks are kept for the same browser profile and site address. [MDN localStorage reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
