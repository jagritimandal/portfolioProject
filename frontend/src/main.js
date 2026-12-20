import { createApp } from 'vue'
import App from './App.vue'
import { initializeTheme } from './services/theme.js'
import './style.css'

initializeTheme()
createApp(App).mount('#app')
