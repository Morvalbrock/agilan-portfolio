/** Join a public asset path onto the Vite base URL (works for root and sub-path deploys). */
export function assetPath(path: string, base: string = import.meta.env.BASE_URL): string {
  const b = base.endsWith('/') ? base : `${base}/`;
  return `${b}${path.replace(/^\/+/, '')}`;
}
