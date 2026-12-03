import type { App, Plugin } from 'vue'
import {
  BocchiHairCubes,
  BocchiMisayosStage,
  BocchiPoulsenStage,
  BocchiShowcase,
  BocchiSplash,
  BocchiStageCanvas
} from './components'

/**
 * Vue 3 plugin registering all Bocchi UI components globally (`app.use(BocchiUIPlugin)`).
 */
export const BocchiUIPlugin: Plugin = {
  install(app: App) {
    app.component('BocchiShowcase', BocchiShowcase)
    app.component('BocchiStageCanvas', BocchiStageCanvas)
    app.component('BocchiMisayosStage', BocchiMisayosStage)
    app.component('BocchiPoulsenStage', BocchiPoulsenStage)
    app.component('BocchiSplash', BocchiSplash)
    app.component('BocchiHairCubes', BocchiHairCubes)
  }
}
