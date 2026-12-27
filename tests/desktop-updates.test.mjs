import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import updates from '../desktop-updates.cjs';

for (const response of [0, 1]) {
    test(`desktop update ${response ? 'waits for exit' : 'restarts on request'}`, async () => {
        const updater = /** @type {import('electron-updater').AppUpdater} */ (new EventEmitter());
        let checked = false;
        let installed = false;
        updater.checkForUpdates = async () => { checked = true; return null; };
        updater.quitAndInstall = () => { installed = true; };
        const dialog = { showMessageBox: async () => ({ response, checkboxChecked: false }) };
        await updates.startUpdates(updater, dialog);
        assert.ok(checked && updater.autoDownload && updater.autoInstallOnAppQuit);
        assert.equal(updater.allowPrerelease, false);
        assert.equal(updater.allowDowngrade, false);
        assert.equal(installed, false);
        const ready = once(updater, 'update-downloaded');
        updater.emit('update-downloaded', /** @type {import('electron-updater').UpdateDownloadedEvent} */ ({ version: '2.2.5' }));
        await ready;
        assert.equal(installed, response === 0);
    });
}
