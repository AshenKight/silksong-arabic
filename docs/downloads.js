(() => {
  const counter = document.querySelector("[data-download-count]");
  const repo = "https://api.github.com/repos/AshenKight/silksong-arabic/releases";
  const packageName = /^(?:Silksong-Arabic-Smart-Installer-[\d.]+\.exe|AshenKnight-Silksong-[\d.]+\.zip)$/i;
  const formatter = new Intl.NumberFormat("ar-SA");

  async function refresh() {
    try {
      let total = 0;
      let url = repo + "?per_page=100";
      while (url) {
        const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
        if (!response.ok) return;
        const releases = await response.json();
        for (const release of releases) {
          if (release.draft || release.prerelease) continue;
          for (const asset of release.assets) {
            if (packageName.test(asset.name) && Number.isSafeInteger(asset.download_count)) {
              total += asset.download_count;
            }
          }
        }
        url = response.headers.get("Link")?.match(/<([^>]+)>; rel="next"/)?.[1];
      }
      counter.textContent = formatter.format(total);
    } catch {
      // Direct release links remain available when GitHub's API is unavailable.
    }
  }

  if (counter) {
    void refresh();
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) void refresh();
    });
  }
})();
