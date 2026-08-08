const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const prompt = require("electron-prompt");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1000,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile("index.html");
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.handle("dialog:alert", async (event, message, type) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  await dialog.showMessageBox(win, {
    type: type === "error" ? "error" : "info",
    buttons: ["OK"],
    message: String(message)
  });
});

ipcMain.handle("dialog:confirm", async (event, message) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  const result = await dialog.showMessageBox(win, {
    type: "question",
    buttons: ["Ja", "Abbrechen"],
    defaultId: 0,
    cancelId: 1,
    message: String(message)
  });
  return result.response === 0;
});

ipcMain.handle("dialog:prompt", async (event, message, defaultValue) => {
  const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
  try {
    return await prompt({
      title: "Maßnahmenkalender",
      label: String(message),
      value: defaultValue != null ? String(defaultValue) : "",
      inputAttrs: { type: "text" },
      type: "input"
    }, win);
  } catch (err) {
    return null;
  }
});
