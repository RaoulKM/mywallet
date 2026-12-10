export const THEME_KEY = "mw_theme";

/** Runs before React paints, so the app never flashes white in dark mode. */
export const themeBootScript = `(function(){try{var c=localStorage.getItem("${THEME_KEY}")||"system";var d=c==="dark"||(c==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})();`;
