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
