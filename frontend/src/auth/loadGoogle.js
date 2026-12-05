const SRC = 'https://accounts.google.com/gsi/client';
let loadingPromise = null;

export function loadGoogle() {
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google);
  }
  if (!loadingPromise) {
    loadingPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        loadingPromise = null;
        if (window.google?.accounts?.id) {
          resolve(window.google);
        } else {
          reject(new Error('Google Sign-In script loaded, but window.google is unavailable.'));
        }
      };
      script.onerror = () => {
        loadingPromise = null;
        script.remove();
        reject(new Error('Unable to load Google Sign-In script. Check network or tracker blockers.'));
      };
      document.head.appendChild(script);
    });
  }
  return loadingPromise;
}
