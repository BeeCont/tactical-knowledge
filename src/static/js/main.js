(() => {
    const root = document.documentElement;
    const button = document.getElementById("themeToggle");

    const STORAGE_KEY = "tk-theme";

    function getSavedTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY) || "dark";
        } catch (error) {
            return "dark";
        }
    }

    function applyTheme(theme) {
        const selectedTheme = theme === "light" ? "light" : "dark";

        root.dataset.theme = selectedTheme;

        if (button) {
            button.textContent = selectedTheme === "dark" ? "☼" : "◐";

            button.setAttribute(
                "aria-label",
                selectedTheme === "dark"
                    ? "Enable light theme"
                    : "Enable dark theme"
            );

            button.title = selectedTheme === "dark"
                ? "Light theme"
                : "Dark theme";
        }

        try {
            localStorage.setItem(STORAGE_KEY, selectedTheme);
        } catch (error) {
            // Theme still works for the current page.
        }
    }

    applyTheme(getSavedTheme());

    if (button) {
        button.addEventListener("click", () => {
            const nextTheme =
                root.dataset.theme === "dark" ? "light" : "dark";

            applyTheme(nextTheme);
        });
    }

    // Synchronize theme between tabs.
    window.addEventListener("storage", (event) => {
        if (event.key === STORAGE_KEY && event.newValue) {
            applyTheme(event.newValue);
        }
    });
})();