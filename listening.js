(() => {
  const examples = window.listeningExamples || [];
  if (!examples.length) return;

  const body = document.getElementById("sample-list");
  const headers = body.closest("table").querySelectorAll("thead th[data-role]");
  const rows = document.createDocumentFragment();
  let playing = null;
  const dialog = document.getElementById("plot-dialog");
  const detail = document.getElementById("plot-detail");
  const title = document.getElementById("plot-title");

  function makeSpectrogram(path, label) {
    const link = document.createElement("a");
    link.className = "spectrogram";
    link.href = path.replace(/^audio\//, "spectrograms/").replace(/\.wav$/, ".png");
    link.setAttribute("aria-label", "Enlarge spectrogram: " + label);
    const image = document.createElement("img");
    image.alt = label + " spectrogram";
    image.loading = "lazy";
    image.src = link.href;
    link.append(image);
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      detail.src = link.href;
      detail.alt = image.alt;
      title.textContent = label;
      dialog.showModal();
    });
    return link;
  }

  function makePlayer(path, label) {
    const player = document.createElement("audio");
    player.controls = true;
    player.preload = "none";
    player.setAttribute("aria-label", label);
    player.addEventListener("play", () => {
      if (playing && playing !== player) playing.pause();
      playing = player;
    });
    player.addEventListener("error", () => {
      const status = document.createElement("span");
      status.setAttribute("role", "status");
      status.textContent = "Audio unavailable.";
      player.replaceWith(status);
    }, { once: true });
    player.src = path;
    return player;
  }

  examples.forEach((example, index) => {
    const row = document.createElement("tr");
    const label = example.id || "Example " + (index + 1);
    const rowHeader = document.createElement("th");
    rowHeader.scope = "row";
    rowHeader.textContent = label;
    row.append(rowHeader);
    headers.forEach(header => {
      const cell = row.insertCell();
      cell.dataset.trackLabel = header.textContent;
      const path = example.tracks?.[header.dataset.role];
      if (path) {
        const trackLabel = label + " — " + header.textContent;
        const media = document.createElement("div");
        media.className = "track-media";
        media.append(makeSpectrogram(path, trackLabel), makePlayer(path, trackLabel));
        cell.append(media);
      } else {
        cell.textContent = "—";
      }
    });
    rows.append(row);
  });
  body.replaceChildren(rows);
})();
