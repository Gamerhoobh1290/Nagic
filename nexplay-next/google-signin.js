import { initializeApp, initializeAuth, inMemoryPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signOut } from '../vendor/firebase/sdk.js';
import { firebaseConfig } from '../js/core/firebase-config.js';

const auth = initializeAuth(initializeApp(firebaseConfig), {
    persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver
});
const nonce = location.hash.slice(1);
history.replaceState(null, '', location.pathname);
const button = document.querySelector('button');
const status = document.querySelector('#status');
button.disabled = !/^[a-f0-9]{64}$/.test(nonce);
button.onclick = async () => {
    button.disabled = true;
    try {
        const result = await signInWithPopup(auth, new GoogleAuthProvider());
        const { idToken } = GoogleAuthProvider.credentialFromResult(result);
        const response = await fetch('/nagic-google-login', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nonce, idToken })
        });
        if (!response.ok) throw new Error('Expired');
        button.hidden = true;
        status.textContent = 'Return to Nagic to finish signing in. You can close this tab.';
    } catch {
        status.textContent = 'Sign-in did not finish. Allow pop-ups, or start again in Nagic.';
        button.disabled = false;
    } finally {
        await signOut(auth);
    }
};
