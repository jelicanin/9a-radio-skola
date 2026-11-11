export function initialView(pathname, savedView, sessionPage) {
  if (pathname.endsWith("/o-projektu.html")) return "about";
  if (["landing", "config", "app"].includes(savedView)) return savedView;
  return sessionPage && sessionPage !== "home" ? "app" : "landing";
}

export function pathForView(currentUrl, view) {
  const root = new URL(".", currentUrl);
  return new URL(view === "about" ? "o-projektu.html" : "./", root).pathname;
}
