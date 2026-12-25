// Opens the page in a window of its own that asks for the fast graphics card (used by start.bat).
// Windows gives browsers the power-saving graphics chip, which makes the 3D themes slow. The flag asks for the fast card
// instead, and only a browser process of its own obeys it, hence the separate profile folder.
const { spawn } = require('child_process'), { existsSync } = require('fs'), path = require('path');
function openViewer(url) {
  const { ProgramFiles = '', LOCALAPPDATA = '' } = process.env, x86 = process.env['ProgramFiles(x86)'] || '';
  const browser = [
    `${ProgramFiles}/Google/Chrome/Application/chrome.exe`,
    `${x86}/Google/Chrome/Application/chrome.exe`,
    `${LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
    `${x86}/Microsoft/Edge/Application/msedge.exe`,
  ].find(existsSync);
  const plain = () => { if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore' }); else console.log(`Open ${url} in your browser.`); };
  if (!browser) return plain();
  spawn(browser, [`--app=${url}`, '--force_high_performance_gpu', '--no-first-run', '--no-default-browser-check', '--start-maximized',
    `--user-data-dir=${path.join(LOCALAPPDATA, 'AgentVillage')}`], { detached: true, stdio: 'ignore' }).on('error', plain).unref();
}
module.exports = { openViewer };
