import { setupNav } from "./nav";

document.documentElement.classList.add("js");

const nav = setupNav();

// Animações e 3D só na página inicial; as outras páginas não baixam esse código.
if (document.getElementById("inicio")) {
  const carousels = document.querySelectorAll<HTMLElement>("[data-carousel]");
  if (carousels.length > 0) {
    import("./carousel").then((m) => carousels.forEach(m.setupCarousel)).catch((err: unknown) => console.error(err));
  }
  const plexus = document.querySelector(".hero-plexus");
  if (plexus instanceof HTMLCanvasElement) {
    import("./plexus").then((m) => m.setupPlexus(plexus)).catch((err: unknown) => console.error(err));
  }
  import("./motion")
    .then((m) => m.setupMotion(nav))
    .catch((err: unknown) => {
      console.error(err);
      document.documentElement.classList.remove("motion");
      document.documentElement.classList.add("is-ready", "no-webgl");
    });
}
