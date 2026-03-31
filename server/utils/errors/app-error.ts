export interface AppErrorShape {
  code: string
  message: string
  details?: unknown
}

export function appError(code: string, message: string, details?: unknown): AppErrorShape {
  return { code, message, details }
}
