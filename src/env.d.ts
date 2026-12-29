declare module '*.glsl' {
  const source: string
  export default source
}
declare module '*.png' {
  const url: string
  export default url
}
declare module '*.jpg' {
  const url: string
  export default url
}
declare module '*.svg' {
  const url: string
  export default url
}
declare const __VERSION__: string
interface Document {
  msExitFullscreen?: () => void
  mozCancelFullScreen?: () => void
  webkitExitFullscreen?: () => void
}
interface Window {
  WebGLDebugUtils?: {
    makeDebugContext: (...args: unknown[]) => WebGLRenderingContext
    glEnumToString: (error: number) => string
  }
}
interface WebGLRenderingContext {
  getFloatExtension: (options: {
    prefer?: string[]
    require?: string[]
    throws?: boolean
  }) => unknown
}
interface HTMLElement {
  msRequestFullscreen?: () => void
  mozRequestFullScreen?: () => void
  webkitRequestFullscreen?: () => void
}
