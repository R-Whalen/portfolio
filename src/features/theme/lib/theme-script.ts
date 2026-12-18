// Runs synchronously in <head> before first paint, so the page never flashes the wrong theme.
// Stored choice wins; otherwise the system preference; dark is the default and the fallback.
export const themeScript = `(function(){var d=document.documentElement,t='dark';try{var s=localStorage.getItem('theme');if(s==='light'||s==='dark'){t=s}else if(window.matchMedia('(prefers-color-scheme: light)').matches){t='light'}}catch(e){}d.setAttribute('data-theme',t)})();`
