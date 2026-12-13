// Switch between the four pages and keep the navigation state in sync.
export function initNavigation() {
  const views = [...document.querySelectorAll(".view")];
  const navButtons = [...document.querySelectorAll(".nav")];
  const crumb = document.querySelector("#crumb");

  // Show a page, return to its top, and notify modules that depend on it.
  function show(name) {
    const activeViewId = `view-${name}`;
    views.forEach((view) => {
      view.classList.toggle("active", view.id === activeViewId);
    });
    navButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.view === name);
    });

    const selectedButton = navButtons.find(
      (button) => button.dataset.view === name,
    );
    if (crumb) {
      crumb.textContent = selectedButton
        ? selectedButton.textContent.trim().replace(/^[^A-Za-z]+/, "")
        : "Overview";
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    window.dispatchEvent(
      new CustomEvent("gmo:viewchange", { detail: { view: name } }),
    );
  }

  navButtons.forEach((button) => {
    button.addEventListener("click", () => show(button.dataset.view));
  });
  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => show(button.dataset.go));
  });
  document.querySelector("#reset").addEventListener("click", () => {
    window.dispatchEvent(new Event("gmo:reset"));
    show("overview");
  });
}
