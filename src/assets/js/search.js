(() => {
  const input = document.getElementById("q");
  const status = document.getElementById("search-status");
  const items = [...document.querySelectorAll("#results > li")];

  // Every word typed must appear somewhere in the trip's text
  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const item of items) {
      const text = item.dataset.search.toLowerCase();
      item.hidden = !words.every((word) => text.includes(word));
      if (!item.hidden) count += 1;
    }
    status.textContent = count
      ? `${count} ${count === 1 ? "trip" : "trips"} found.`
      : "No trips found. Try a state or a shorter word.";
  };

  input.value = new URLSearchParams(window.location.search).get("q") || "";
  input.addEventListener("input", filter);
  filter();
})();
