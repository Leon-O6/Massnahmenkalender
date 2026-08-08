const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("nativeDialog", {
  alert: (message, type) => ipcRenderer.invoke("dialog:alert", message, type),
  confirm: (message) => ipcRenderer.invoke("dialog:confirm", message),
  prompt: (message, defaultValue) => ipcRenderer.invoke("dialog:prompt", message, defaultValue)
});
