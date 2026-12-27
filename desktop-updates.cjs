'use strict';

/**
 * @param {import('electron-updater').AppUpdater} updater
 * @param {Pick<import('electron').Dialog, 'showMessageBox'>} dialog
 */
function startUpdates(updater, dialog) {
    updater.autoDownload = true;
    updater.autoInstallOnAppQuit = true;
    updater.allowPrerelease = false;
    updater.allowDowngrade = false;
    let ready = false;
    let checking = false;
    /** @param {unknown} error */
    const warn = (error) => console.warn('NexPlay update failed:', error instanceof Error ? error.message : error);
    updater.on('error', warn);
    updater.once('update-downloaded', async ({ version }) => {
        ready = true;
        try {
            const { response } = await dialog.showMessageBox({
                type: 'info',
                title: 'NexPlay update',
                message: `NexPlay ${version} is ready to install.`,
                detail: 'Restart now or keep listening and install when you quit NexPlay.',
                buttons: ['Restart now', 'Install on exit'],
                defaultId: 1,
                cancelId: 1
            });
            if (response === 0) updater.quitAndInstall();
        } catch (error) {
            warn(error);
        }
    });
    const check = async () => {
        if (checking || ready) return;
        checking = true;
        try {
            const result = await updater.checkForUpdates();
            await result?.downloadPromise;
        } catch (error) {
            warn(error);
        } finally {
            checking = false;
        }
    };
    setInterval(check, 6 * 60 * 60 * 1000).unref();
    return check();
}

module.exports = { startUpdates };
