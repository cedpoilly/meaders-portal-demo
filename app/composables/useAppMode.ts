export function useAppMode() {
  const runtimeConfig = useRuntimeConfig()

  return {
    demoMode: Boolean(runtimeConfig.public.demoMode)
  }
}
