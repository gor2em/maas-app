/**
 * Merkezi ortam değişkeni yönetimi.
 * Tüm `import.meta.env` erişimleri buradan yapılır.
 * Eksik zorunlu değişken varsa başlangıçta hata fırlatır.
 */

function requireEnv(key: string): string {
  const value = import.meta.env[key] as string | undefined
  if (!value) throw new Error(`Ortam değişkeni eksik: ${key}`)
  return value
}

export const config = {
  apiKey: requireEnv('VITE_MAAS_API_KEY'),
  baseUrl: requireEnv('VITE_MAAS_BASE_URL'),
} as const
