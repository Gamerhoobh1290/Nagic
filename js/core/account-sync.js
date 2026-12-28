const songId = /^(yt|itunes|deezer|spotify)_[A-Za-z0-9_-]{1,128}$/;
const safeId = /^[A-Za-z0-9_-]{1,128}$/;
const fields = {
    playback: ['autoplayOnTrackClick', 'seekStepSeconds', 'speedAudio', 'skipIntroSeconds', 'skipOutroSeconds'],
    appearance: ['themeMode', 'density', 'reducedMotion', 'defaultViewMode'],
    onlineMusic: ['preferYoutubeDiscovery', 'autoplayRadioEnabled'],
    resume: ['onlineEnabled', 'minimumDurationSeconds'],
    library: ['showOnlineInLibrary'],
    queue: ['favoriteWeight', 'recencyWeight', 'sameArtistPenalty', 'tagAffinityWeight', 'longFormBias']
};
const list = value => Array.isArray(value) ? value : [];
const clean = (s, max = 320) => typeof s === 'string' ? s.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, max) : '';
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const byId = items => new Map(list(items).map(item => [item.id, item]));

function portableSong(song) {
    if (!song || song.privateSession || song.source === 'local' || !songId.test(song.id)) return null;
    const id = String(song.id);
    const provider = id.startsWith('yt_') ? 'youtube' : id.split('_')[0];
    const track = { id, provider };
    for (const key of ['title', 'artist', 'channelTitle', 'releaseTitle']) {
        if (clean(song[key])) track[key] = clean(song[key]);
    }
    for (const key of ['videoId', 'channelId', 'providerTrackId', 'providerArtistId', 'providerReleaseId']) {
        if (song[key] && safeId.test(song[key])) track[key] = String(song[key]);
    }
    if (provider === 'youtube') track.videoId = id.slice(3);
    if (/^https:\/\/(?:[\w-]+\.)*(?:ytimg\.com|mzstatic\.com|dzcdn\.net|scdn\.co|ggpht\.com)\/[\w./%=-]+$/i.test(song.cover)) {
        track.cover = song.cover.slice(0, 512);
    }
    track.duration = Math.max(0, Number(song.duration) || 0);
    track.addedAt = Math.max(0, Number(song.addedAt) || 0);
    track.isFavorite = !!song.isFavorite;
    return track;
}

export function portableSettings(value) {
    const result = {};
    for (const [section, keys] of Object.entries(fields)) {
        for (const key of keys) {
            const v = value?.[section]?.[key];
            if (typeof v === 'boolean' || Number.isFinite(v) ||
                (typeof v === 'string' && /^[a-z-]{1,24}$/.test(v))) {
                (result[section] ??= {})[key] = v;
            }
        }
    }
    return result;
}

// Apply the same allowlist on both sides of the network boundary.
export function snapshot({ tracks, playlists, settings }) {
    const songs = byId(list(tracks).map(portableSong).filter(Boolean));
    const groups = new Map();
    for (const p of list(playlists)) {
        if (!p?.id || !safeId.test(p.id) || p.privateSession) continue;
        const ids = [...new Set(list(p.tracks).filter(id => songs.has(id)))];
        if (ids.length) groups.set(p.id, { id: String(p.id), name: clean(p.name, 160) || 'Playlist', tracks: ids });
    }
    return { tracks: [...songs.values()], playlists: [...groups.values()], settings: portableSettings(settings) };
}

function mergeCollection(previous, local, remote, combine) {
    const base = byId(previous), device = byId(local), cloud = byId(remote);
    const result = [];
    for (const id of new Set([...cloud.keys(), ...device.keys()])) {
        const a = base.get(id), b = device.get(id), c = cloud.get(id);
        if (a && (!b || !c)) continue;
        result.push(b && c ? combine(a, b, c) : b || c);
    }
    return result;
}

function mergeFields(base, local, remote) {
    const result = { ...remote };
    for (const [key, value] of Object.entries(local)) {
        if (base ? !equal(base[key], value) : !(key in remote)) result[key] = value;
    }
    return result;
}

// Merge against what this device last saw, so stale clients cannot resurrect deletions.
export function reconcile(previous, local, remote) {
    if (!remote) return local;
    const tracks = mergeCollection(previous?.tracks, local.tracks, remote.tracks, (a, b, c) => {
        const song = mergeFields(a, b, c);
        if (!a) song.isFavorite = b.isFavorite || c.isFavorite;
        return song;
    });
    const playlists = mergeCollection(previous?.playlists, local.playlists, remote.playlists, (a, b, c) => {
        const group = mergeFields(a, b, c);
        const before = new Set(a?.tracks);
        const current = new Set(b.tracks), incoming = new Set(c.tracks);
        group.tracks = [...new Set([...group.tracks, ...c.tracks, ...b.tracks])]
            .filter(id => !before.has(id) || (current.has(id) && incoming.has(id)));
        return group;
    });
    const settings = { ...remote.settings };
    for (const [key, value] of Object.entries(local.settings)) {
        settings[key] = mergeFields(previous?.settings?.[key], value, remote.settings[key] || {});
    }
    return snapshot({ tracks, playlists, settings });
}

// Leave local-only playlists untouched, even when a mixed playlist disappears in the cloud.
export function applyPlaylists(playlists, oldOnlineIds, incoming) {
    const remaining = byId(incoming);
    const result = [];
    for (const p of playlists) {
        const update = remaining.get(p.id);
        remaining.delete(p.id);
        const online = [...(update?.tracks || [])];
        const ids = p.tracks.flatMap(id => oldOnlineIds.has(id) ? online.splice(0, 1) : [id]);
        ids.push(...online);
        if (update || ids.length || !p.tracks.length) {
            result.push({ ...p, name: update?.name || p.name, tracks: ids });
        }
    }
    return [...result, ...remaining.values()];
}
