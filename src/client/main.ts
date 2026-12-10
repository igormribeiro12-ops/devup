import { setupAudience } from "./audience";
import { setupNav } from "./nav";

document.documentElement.classList.add("js");

const nav = setupNav();

// Filtro da seção "Para quem": roda já, para um link com ?para= abrir com a aba certa sem piscar.
const audience = document.querySelector<HTMLElement>("[data-audience]");
if (audience) setupAudience(audience);

// Animações e 3D só na página inicial; as outras páginas não baixam esse código.
if (document.getElementById("inicio")) {
  const carousels = document.querySelectorAll<HTMLElement>("[data-carousel]");
  if (carousels.length > 0) {
    import("./carousel").then((m) => carousels.forEach(m.setupCarousel)).catch((err: unknown) => console.error(err));
  }
  // As partículas são enfeite: só começam depois que a página terminou de carregar.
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
  import("./motion")
    .then((m) => m.setupMotion(nav))
    .catch((err: unknown) => {
      console.error(err);
      document.documentElement.classList.remove("motion");
      document.documentElement.classList.add("is-ready", "no-webgl");
    });
}
