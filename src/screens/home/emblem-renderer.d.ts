// Types for the shared canvas renderer of the animated MPI logo (src/ui/brand/mpi-emblem/mpiEmblemRenderer.js),
// used directly by the home page hero.
declare module "*/mpiEmblemRenderer.js" {
  export interface MpiEmblemInstance {
    ready: Promise<void>
    renderProgress(p: number): void
    play(): void
    pause(): void
    seek(seconds: number): void
    time(): number
    destroy(): void
  }
  export const DEFAULTS: { duration: number } & Record<string, unknown>
  export function supportsCanvasEmblem(): boolean
  export function createMpiEmblem(
    container: HTMLElement,
    atlasUrl: string,
    lightingUrl: string,
    options?: Record<string, unknown>,
  ): MpiEmblemInstance
}

// The emblem's bar geometry, shared with the hero's particle field.
declare module "*/mpiEmblemBars.js" {
  /** Emblem centre in artwork pixels (851 × 1094 box). */
  export const MPI_EMBLEM_CENTRE: [number, number]
  /** Each bar: [x, y, w, h, atlasX, atlasY, angle° (clockwise from east), light]. */
  export const MPI_EMBLEM_BARS: [number, number, number, number, number, number, number, number][]
}
