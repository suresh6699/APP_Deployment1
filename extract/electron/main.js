const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

const BACKEND_PORT = 3001;
const FRONTEND_PORT = 3000;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, 'icon.ico'),
    backgroundColor: '#ffffff',
    show: false
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());

  if (isDev) {
    mainWindow.loadURL(`http://localhost:${FRONTEND_PORT}`);
    mainWindow.webContents.openDevTools();
  } else {
    // Load FROM app.asar (correct path inside ASAR!)
    const prodIndex = path.join(__dirname, '../frontend/build/index.html');
    console.log("Loading:", prodIndex);

    mainWindow.loadFile(prodIndex);
  }

  mainWindow.on("closed", () => (mainWindow = null));
  createMenu();
}

function startBackend() {
  return new Promise((resolve, reject) => {
    console.log("Starting backend...");

    const backendPath = isDev
      ? path.join(__dirname, '../backend')
      : path.join(process.resourcesPath, 'backend');

    const serverScript = path.join(backendPath, 'server.js');

    console.log("Backend Path:", backendPath);
    console.log("Server Script:", serverScript);

    backendProcess = spawn("node", [serverScript], {
      cwd: backendPath,
      env: { ...process.env, PORT: BACKEND_PORT },
      stdio: "inherit"
    });

    backendProcess.on("error", err => reject(err));

    setTimeout(resolve, 1500);
  });
}

function createMenu() {
  const menu = Menu.buildFromTemplate([
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "toggleDevTools" }
      ]
    }
  ]);

  Menu.setApplicationMenu(menu);
}

app.whenReady().then(async () => {
  try {
    await startBackend();
    createWindow();
  } catch (err) {
    console.error("Failed to start:", err);
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== "darwin") app.quit();
});
