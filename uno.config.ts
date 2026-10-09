import { defineConfig, presetUno } from 'unocss'
import transformerDirectives from '@unocss/transformer-directives'
import transformerVariantGroup from '@unocss/transformer-variant-group'

export default defineConfig({
  presets: [presetUno()],
  transformers: [transformerDirectives(), transformerVariantGroup()],
  theme: {
    fontFamily: {
      sans: [
        'eafont',
        'HarmonyOS_M',
        'PingFang SC',
        'Hiragino Sans GB',
        'Microsoft YaHei',
        'STHeiti',
        'WenQuanYi Micro Hei',
        'Helvetica',
        'Arial',
        'sans-serif',
      ].join(','),
    },
  },
  shortcuts: {
    'flex-center': 'flex items-center justify-center',
  },
})
