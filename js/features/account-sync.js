import { snapshot, reconcile, applyPlaylists } from '../core/account-sync.js';
import { firebaseConfig } from '../core/firebase-config.js';

let sdk, auth, database, loading, active, unsubscribe, switching = false;
let message = '', error = false;
const encode = JSON.stringify;
const privateMode = () => typeof shouldBypassStorageWriteForPrivateSession === 'function' && shouldBypassStorageWriteForPrivateSession();
const desktop = window.NexPlayDesktop?.isDesktopApp;
const profileKey = 'nagic-account-active-v1';

function read() {
    return snapshot({ tracks: Object.values(state.savedOnlineMusicLibraryIndex || {}), playlists: state.playlists, settings: state.appSettings });
}

function apply(data) {
    if (privateMode()) throw new Error('private');
    const old = new Map(getSavedOnlineLibraryTracks().map(track => [track.id, track]));
    const ids = new Set(data.tracks.map(t => t.id));
    state.playlists = applyPlaylists(state.playlists, new Set(old.keys()), data.playlists);
    state.tracks = state.tracks.filter(t => !old.has(t.id) || ids.has(t.id) || !isOnlineMusicTrackRecord(t));
    const songs = data.tracks.map(t => ({ ...old.get(t.id), ...t, source: 'online-music' }));
    replaceSavedOnlineMusicLibrary(songs);
    for (const track of songs) {
        const saved = syncOnlineTrackIntoMainLibrary(track, { allowInsert: true, persistLibrary: false });
        if (saved && saved.isFavorite !== track.isFavorite) {
            saved.isFavorite = track.isFavorite;
            persistTrackMetadata(saved);
        }
    }
    replaceSavedOnlineMusicLibrary(songs);
    persistSavedOnlineMusicLibrary();
    persistPlaylists();
    for (const [section, prefs] of Object.entries(data.settings)) {
        Object.assign(state.appSettings[section] ??= {}, prefs);
    }
    applyAppSettings({ persist: true });
    updateLibraryStatsLabel();
    renderNav();
    if (state.activeTab === 'settings') renderSettingsTab();
    else renderTracks({ preserveScroll: true });
}

// Store only the previous sync point and pre-login guest view locally.
// Reopening an offline device must not treat a stale library as new additions.
let storage;
async function checkpoint(key, value) {
    storage ??= new Promise((resolve, reject) => {
        const request = indexedDB.open('nagic-account-sync', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('snapshots');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
    const db = await storage;
    return new Promise((resolve, reject) => {
        const tx = db.transaction('snapshots', value === undefined ? 'readonly' : 'readwrite');
        const store = tx.objectStore('snapshots');
        const request = value === undefined ? store.get(key) : value === null ? store.delete(key) : store.put(value, key);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
    });
}

function status(text, failed = false) {
    message = text;
    error = failed;
    document.querySelectorAll('nagic-account').forEach(el => el.update());
}

function describe(e) {
    return ({
        'auth/invalid-credential': 'Check your email and password.',
        'auth/email-already-in-use': 'Email already registered. Sign in or reset your password.',
        'auth/invalid-email': 'Enter a valid email address.',
        'auth/weak-password': 'Choose a stronger password with at least 8 characters.',
        'auth/popup-blocked': 'Allow pop-ups to continue with Google.',
        'auth/popup-closed-by-user': 'Sign-in cancelled.',
        'auth/network-request-failed': 'Check your internet connection and try again.',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
        'permission-denied': 'Sync access denied. Sign out and sign in again.',
        'resource-exhausted': 'Sync quota reached. Changes stay on this device for now.',
        'full': 'This account has reached its 900 KB sync limit. Changes are saved locally.',
        'format': 'This library needs a newer version of Nagic.',
        'private': 'Sync pauses during private sessions.'
    })[e.code || e.message] || 'Could not connect. Check your connection and try again.';
}

function decode(doc) {
    if (!doc.exists()) return null;
    const { version, payload } = doc.data();
    if (version !== 1) throw new Error('format');
    const data = JSON.parse(payload);
    if (!Array.isArray(data?.tracks) || !Array.isArray(data.playlists) || !data.settings) throw new Error('format');
    return snapshot(data);
}

async function sync(session, force = false) {
    if (!session || session !== active || switching || privateMode() || session.busy || (!session.loaded && !force)) return;
    const local = read();
    if (!force && !session.dirty && encode(local) === session.seen) return;
    if (!navigator.onLine) return status('Offline · Changes will sync when you reconnect.');
    session.busy = true;
    session.dirty = false;
    status('Syncing…');
    try {
        const merged = await sdk.runTransaction(database, async tx => {
            const doc = await tx.get(session.ref);
            const remote = decode(doc);
            const data = reconcile(session.base, local, remote);
            const payload = encode(data);
            if (new TextEncoder().encode(payload).length > 921600) throw new Error('full');
            if (active !== session || privateMode() || switching) throw new Error('private');
            if (payload !== encode(remote)) tx.set(session.ref, { version: 1, payload });
            return data;
        });
        if (active !== session || switching || privateMode()) {
            session.dirty = true;
            return;
        }
        session.loaded = true;
        const current = read();
        const pending = encode(local) !== encode(current);
        const result = pending ? reconcile(local, current, merged) : merged;
        if (encode(current) !== encode(result)) apply(result);
        // UI editors mutate playlists in place. Keep the comparison point independent.
        session.base = structuredClone(merged);
        session.seen = encode(read());
        session.dirty ||= pending;
        await checkpoint('base', session.base);
        if (active === session) status('Synced · ' + merged.tracks.length + ' online tracks');
    } catch (e) {
        session.dirty = true;
        session.retry = Date.now() + 60000;
        if (active === session) status(describe(e), true);
    } finally {
        session.busy = false;
    }
}

async function accountChanged(user) {
    unsubscribe?.();
    active = null;
    if (privateMode()) return;
    switching = true;
    try {
        const previous = localStorage.getItem(profileKey);
        if (previous && previous !== user?.uid) {
            const guest = await checkpoint('guest');
            if (!guest) throw new Error('format');
            apply(guest);
            localStorage.removeItem(profileKey);
            await checkpoint('base', null);
        }
        if (!user) {
            status('');
            return;
        }
        if (previous !== user.uid) {
            await checkpoint('guest', read());
            await checkpoint('base', null);
            localStorage.setItem(profileKey, user.uid);
        }
        const ref = sdk.doc(database, 'nagicSync', user.uid);
        const session = { ref, base: await checkpoint('base'), loaded: false, dirty: true };
        active = session;
        status(navigator.onLine ? 'Connecting…' : 'Offline · Changes will sync when you reconnect.');
        unsubscribe = sdk.onSnapshot(ref, { includeMetadataChanges: true }, doc => {
            if (session !== active || doc.metadata.hasPendingWrites || doc.metadata.fromCache) return;
            session.loaded = true;
            if (session.base && doc.data()?.payload === encode(session.base) && !session.dirty) return;
            session.dirty = true;
            sync(session);
        }, e => status(describe(e), true));
    } finally {
        switching = false;
        document.querySelectorAll('nagic-account').forEach(el => el.update());
    }
}

async function connect() {
    sdk = await import('../../vendor/firebase/sdk.js');
    const app = sdk.initializeApp(firebaseConfig);
    auth = desktop ? sdk.initializeAuth(app, { persistence: sdk.indexedDBLocalPersistence }) : sdk.getAuth(app);
    database = sdk.getFirestore(app);
    sdk.onAuthStateChanged(auth, user => accountChanged(user).catch(e => status(describe(e), true)));
    setInterval(() => {
        if (privateMode()) return;
        if (!active && auth.currentUser && !switching) {
            accountChanged(auth.currentUser).catch(e => status(describe(e), true));
        } else if (active && !(active.retry > Date.now()) && !document.hidden) sync(active);
    }, 4500);
    window.addEventListener('online', () => sync(active, true));
    window.addEventListener('offline', () => { if (active) status('Offline · Changes will sync when you reconnect.'); });
    document.addEventListener('visibilitychange', () => sync(active));
}

function start() {
    if (privateMode()) return;
    loading ??= connect().catch(e => { loading = null; status(describe(e), true); });
    return loading;
}

class NagicAccount extends HTMLElement {
    connectedCallback() {
        if (privateMode()) { this.hidden = true; return; }
        this.innerHTML = `
            <style>
            nagic-account{display:block;color:#f4f2ff;border:1px solid #b7a7ff38;background:linear-gradient(115deg,#211e39,#111521);border-radius:18px;padding:20px;text-align:left}
            nagic-account [hidden]{display:none!important}
            nagic-account h2{font-size:18px;font-weight:800;margin:0}
            nagic-account p{font-size:13px;line-height:1.55;color:#c7c4db;margin:6px 0 12px;overflow-wrap:anywhere}
            nagic-account .row{display:flex;gap:9px;flex-wrap:wrap;align-items:center}
            nagic-account button,nagic-account input{font:600 14px/1.25 system-ui;border-radius:10px;background:#ffffff0d;border:1px solid #ffffff30;padding:11px 14px;color:#fff;min-height:42px}
            nagic-account button{cursor:pointer}
            nagic-account button:first-child{background:#cbbdff;color:#151126}
            nagic-account button:disabled{opacity:.55}
            nagic-account input{min-width:0;width:100%;background:#08091488;font-size:16px;flex:1 1 220px}
            nagic-account form{margin-top:12px;max-width:650px}
            nagic-account [role=status]{color:#b2f7da;margin-bottom:0}
            nagic-account [role=status]:empty{display:none}
            </style>
            <h2>Nagic account</h2>
            <p data-name></p>
            <p>Sync saved online music, favorites, online tracks in playlists and shared preferences. Local files stay on this device.</p>
            <div class="row" data-login>
                <button type="button" data-action="google">Continue with Google</button>
                <button type="button" data-action="email">Sign in with email</button>
                <button type="button" data-action="create">Create account</button>
            </div>
            <form hidden>
                <div class="row">
                    <input type="email" required autocomplete="username" placeholder="Email address" aria-label="Email address">
                    <input type="password" required autocomplete="current-password" placeholder="Password" aria-label="Password">
                </div>
                <div class="row" style="margin-top:10px">
                    <button type="submit">Sign in</button>
                    <button type="button" data-action="reset">Reset password</button>
                </div>
            </form>
            <div data-account class="row" hidden>
                <button type="button" data-action="sync">Sync now</button>
                <button type="button" data-action="logout">Sign out</button>
            </div>
            <p role="status"></p>`;
        this.onclick = event => {
            const action = event.target.closest('[data-action]')?.dataset.action;
            if (action) this.act(action);
        };
        this.querySelector('form').onsubmit = e => { e.preventDefault(); this.act(this.mode); };
        this.update();
        start();
    }

    update() {
        const signedIn = !!auth?.currentUser;
        this.querySelector('[data-name]').textContent = auth?.currentUser?.email || '';
        this.querySelector('[data-login]').hidden = signedIn;
        this.querySelector('[data-account]').hidden = !signedIn;
        if (signedIn) {
            this.querySelector('form').hidden = true;
            this.querySelector('form').reset();
        }
        const line = this.querySelector('[role=status]');
        line.style.color = error ? '#ffbaba' : '';
        line.textContent = message;
    }

    async act(action) {
        if (privateMode() || this.busy || switching) return;
        const form = this.querySelector('form');
        const [email, password] = form.querySelectorAll('input');
        if (action === 'email' || action === 'create') {
            this.mode = action === 'email' ? 'login' : 'register';
            form.hidden = false;
            password.autocomplete = action === 'create' ? 'new-password' : 'current-password';
            password.minLength = action === 'create' ? 8 : 1;
            password.placeholder = action === 'create' ? 'At least 8 characters' : 'Password';
            form.querySelector('[type=submit]').textContent = action === 'email' ? 'Sign in' : 'Create account';
            form.querySelector('[data-action=reset]').hidden = action === 'create';
            email.focus();
            return;
        }
        this.busy = true;
        try {
            if (!auth) await start();
            if (action === 'sync') return await sync(active, true);
            if (action === 'logout') {
                if (active?.busy || !active?.loaded || active.dirty || encode(read()) !== active.seen) {
                    await sync(active, true);
                    if (active?.busy) return status('Sync in progress. Try signing out again in a moment.');
                    if ((!active?.loaded || active.dirty || encode(read()) !== active.seen) &&
                        !confirm('There are unsynced changes. Sign out and restore the collection from before sign-in? Unsynced account changes will be lost.')) return;
                }
                await sdk.signOut(auth);
            } else if (action === 'google') {
                const provider = new sdk.GoogleAuthProvider();
                if (desktop) {
                    status('Finish Google sign-in in your browser.');
                    const token = await window.NexPlayDesktop.signInWithGoogle();
                    if (!token) return status('Sign-in expired. Please try again.', true);
                    await sdk.signInWithCredential(auth, sdk.GoogleAuthProvider.credential(token));
                } else await sdk.signInWithPopup(auth, provider);
            } else if (action === 'reset') {
                if (!email.reportValidity()) return;
                await sdk.sendPasswordResetEmail(auth, email.value.trim());
                status('If this address has an account, check your inbox.');
            } else {
                const signIn = action === 'register' ? sdk.createUserWithEmailAndPassword : sdk.signInWithEmailAndPassword;
                await signIn(auth, email.value.trim(), password.value);
            }
        } catch (e) { status(describe(e), true); }
        finally { this.busy = false; }
    }
}

customElements.define('nagic-account', NagicAccount);
if (localStorage.getItem(profileKey)) {
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
}
