import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshot, reconcile, applyPlaylists } from '../js/core/account-sync.js';

const song = id => ({ id, source: 'online-music', title: 'Test', addedAt: 5 });
const group = tracks => ({ id: 'mix', name: 'Mix', tracks });

test('sync only carries saved online songs and portable preferences', () => {
    const data = snapshot({
        tracks: [
            { ...song('yt_song'), cover: 'file:///secret', savedPath: 'secret', assignedLyricsRaw: 'secret' },
            { ...song('yt_local'), source: 'local' },
            { ...song('yt_private'), privateSession: true }
        ],
        playlists: [group(['yt_local', 'yt_song', 'yt_private']), { id: 'local', name: 'secret', tracks: ['yt_local'] }],
        settings: { onlineMusic: { customApiKey: 'secret', autoplayRadioEnabled: true }, library: { watchedFolders: ['secret'] } }
    });
    assert.deepEqual(data.playlists, [group(['yt_song'])]);
    assert.deepEqual(data.settings, { onlineMusic: { autoplayRadioEnabled: true } });
    assert.equal(data.tracks.length, 1);
    assert.doesNotMatch(JSON.stringify(data), /secret|yt_local|yt_private/);
});

test('mixed playlists preserve local positions and local-only lists survive cloud removal', () => {
    const playlist = group(['one', 'yt_a', 'two', 'yt_b']);
    const ids = new Set(['yt_a', 'yt_b']);
    assert.deepEqual(applyPlaylists([playlist], ids, [group(['yt_b', 'yt_a'])]), [group(['one', 'yt_b', 'two', 'yt_a'])]);
    assert.deepEqual(applyPlaylists([playlist], ids, []), [group(['one', 'two'])]);
});

test('concurrent additions merge while deletions and remote preference changes survive', () => {
    const make = (ids, theme = 'dark') => snapshot({
        tracks: ids.map(song), playlists: [group(ids)], settings: { appearance: { themeMode: theme } }
    });
    const base = make(['yt_a', 'yt_b']);
    const local = make(['yt_a', 'yt_b', 'yt_c']);
    const remote = make(['yt_b', 'yt_d'], 'light');
    const result = reconcile(base, local, remote);
    assert.deepEqual(result.playlists[0].tracks, ['yt_b', 'yt_c', 'yt_d']);
    assert.equal(result.settings.appearance.themeMode, 'light');
    assert.deepEqual(reconcile(result, result, result), result);
});
