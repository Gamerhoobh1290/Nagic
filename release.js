// The HTML keeps a verified installer link if GitHub is unavailable or rate limited.
(async () => {
    const repo = 'Gamerhoobh1290/Nagic';
    try {
        const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest', {
            credentials: 'omit', referrerPolicy: 'no-referrer'
        });
        if (!response.ok) return;
        const release = await response.json();
        if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name) || release.draft || release.prerelease) return;
        const name = 'Nagic-Setup-' + release.tag_name.slice(1) + '.exe';
        const url = 'https://github.com/' + repo + '/releases/download/' + release.tag_name + '/' + name;
        const file = release.assets.find(asset => asset.browser_download_url === url && asset.state === 'uploaded');
        if (!file || !(file.size > 0)) return;
        document.querySelector('[data-download]').href = url;
        const version = document.querySelector('[data-version]');
        version.href = 'https://github.com/' + repo + '/releases/tag/' + release.tag_name;
        version.textContent = release.tag_name;
        document.getElementById('size').textContent = Math.round(file.size / 1048576) + ' MB';
    } catch {
        // Leave the static version, download and size together.
    }
})();
