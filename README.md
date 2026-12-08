# Interactive To-Do List with LocalStorage

**InternCircle · Fullstack Web Development · Project 02**

Add tasks, mark them complete, delete them and filter the list by All, Active or Done. The remaining count always covers the full list. **Clear completed** removes every completed task in one action.

## Open the project

Extract the ZIP and keep `index.html`, `style.css` and `app.js` in the same folder. For a reliable storage test, open the extracted folder in VS Code, right-click `index.html` and choose **Open with Live Server**. Add a task and reload the same URL. You can also open `index.html` directly for a quick preview, although browser support for storage on file URLs varies. [MDN localStorage reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

The three source files use standard HTML, CSS and JavaScript. The app starts with an empty list when the browser has no saved tasks for that address.

| File | Contents |
| --- | --- |
| `index.html` | Form, task list, filter controls and status text |
| `style.css` | Responsive layout, focus styles and completed-task styles |
| `app.js` | Task array, event handlers, rendering and storage |
| `STORAGE_NOTE.md` | Short save and load description for submission |
| `Project_02_Report.pdf` | Project overview, testing summary and example screen |

## Quick walkthrough

1. Enter a task and press **Enter**, or select **Add task**.
2. Tick its checkbox and switch between **Active** and **Done**.
3. Reload the page at the same address and confirm the task is still present under **All**.
4. Use **Delete** to remove one task, or **Clear completed** to remove the completed tasks together.

## Publish and submit

1. Upload the extracted files to your GitHub repository with `index.html` at the root.
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, and select the branch that contains the files and `/(root)`. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Open the published page, add a task and reload to confirm it is saved. Submit the published page URL, the repository URL and the short explanation in `STORAGE_NOTE.md`.
