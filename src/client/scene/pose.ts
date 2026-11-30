/**
 * Estado compartilhado entre as animações (GSAP) e a cena 3D.
 * Fica num módulo separado para que o código de animação não precise carregar o Three.js.
 */

/** Pose do símbolo. x/y são frações da metade da área visível (-1 a 1), o resto em unidades da cena. */
export interface Pose {
  x: number;
  y: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  /** Distância da câmera. */
  cam: number;
  /** Multiplicador das luzes. */
  light: number;
  opacity: number;
}

export interface SceneInput {
  /** Pose da abertura e da sequência de rolagem. */
  story: Pose;
  /** Pose do retorno na seção de impacto. */
  impact: Pose;
  /** Deslocamentos da entrada, somados à pose ativa. */
  intro: { opacity: number; cam: number; ry: number; scale: number };
  /** Ponteiro normalizado (-1 a 1), para a leve inclinação. */
  pointer: { x: number; y: number };
  /** Flutuação e rotação contínuas. Desligadas com prefers-reduced-motion. */
  idle: boolean;
}

export const HIDDEN: Readonly<Pose> = { x: 0, y: 0, scale: 1, rx: 0, ry: 0, rz: 0, cam: 12, light: 1, opacity: 0 };

export function createPose(p: Partial<Pose> = {}): Pose {
  return { ...HIDDEN, ...p };
}
