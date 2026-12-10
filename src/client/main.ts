import { setupNav } from "./nav";
import { registerWebMcp, type ModelContextLike } from "./webmcp";

document.documentElement.classList.add("js");

// Ferramentas para agentes de IA no navegador (WebMCP), registradas já no carregamento.
// Um erro aqui nunca pode quebrar o site.
try {
  registerWebMcp((navigator as Navigator & { modelContext?: ModelContextLike }).modelContext);
} catch (err: unknown) {
  console.error(err);
}

const nav = setupNav();

// Constelação de partículas: na abertura da home e no topo das páginas de perfil.
// É enfeite: só começa depois que a página terminou de carregar.
const plexus = document.querySelector(".hero-plexus");
if (plexus instanceof HTMLCanvasElement) {
  const start = (): void => {
    const run = (): void => {
      import("./plexus").then((m) => m.setupPlexus(plexus)).catch((err: unknown) => console.error(err));
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 2000 });
    else setTimeout(run, 200);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

// Animações e 3D só na página inicial; as outras páginas não baixam esse código.
if (document.getElementById("inicio")) {
  const carousels = document.querySelectorAll<HTMLElement>("[data-carousel]");
  if (carousels.length > 0) {
    import("./carousel").then((m) => carousels.forEach(m.setupCarousel)).catch((err: unknown) => console.error(err));
  }
  import("./motion")
    .then((m) => m.setupMotion(nav))
    .catch((err: unknown) => {
      console.error(err);
      document.documentElement.classList.remove("motion");
      document.documentElement.classList.add("is-ready", "no-webgl");
    });
}
