import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@/styles/global.scss'

import App from './App.vue'
import router from './router'
import { espejarLeadsEnMetrics } from './utils/espejoMetrics'

// Copia de los leads al CRM propio (Metrics) hasta el corte de GoHighLevel.
espejarLeadsEnMetrics('landing-reconstruccion')

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
