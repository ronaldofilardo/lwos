// Anti-FOUC: aplica o tema antes do bundle React montar.
// Deve casar com THEME_STORAGE_KEY em client/src/contexts/ThemeContext.tsx.
(function () {
  try {
    var stored = localStorage.getItem("lucathi-theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = stored === "dark" || (stored !== "light" && prefersDark);
    if (isDark) document.documentElement.classList.add("dark");
  } catch (e) {
    /* storage indisponível — mantém light */
  }
})();
