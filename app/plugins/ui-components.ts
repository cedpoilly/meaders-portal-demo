import AppEmptyState from '~/components/ui/AppEmptyState.vue'
import AppPageHeader from '~/components/ui/AppPageHeader.vue'
import AppStatusBadge from '~/components/ui/AppStatusBadge.vue'
import AppTable from '~/components/ui/AppTable.vue'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('AppPageHeader', AppPageHeader)
  nuxtApp.vueApp.component('AppEmptyState', AppEmptyState)
  nuxtApp.vueApp.component('AppStatusBadge', AppStatusBadge)
  nuxtApp.vueApp.component('AppTable', AppTable)
})
