export function logInfo(message: string, meta?: Record<string, unknown>) {
  console.info(message, meta || {})
}
