// Applies a value such as ?q=carpet from the page address. Pages are built in advance without any
// such values; the router fills them in just after the page has loaded, so we watch for them.
export function useAddressValue(name: string, apply: (value: string) => void) {
  const router = useRouter()
  onMounted(() => {
    const stop = watch(
      () => router.currentRoute.value.query[name],
      value => {
        if (typeof value === 'string' && value) apply(value)
      },
      { immediate: true }
    )
    onBeforeUnmount(stop)
  })
}
