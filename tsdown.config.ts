import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    'index': 'src/index.ts',
    'hooks/index': 'src/hooks/index.ts',
    'themes/index': 'src/themes/index.ts',
  },
  format: ['esm', 'cjs'],
  unbundle: true,
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: false,
  platform: 'neutral',
  deps: {
    neverBundle: ['react', 'react-dom', 'echarts', 'echarts-gl'],
  },
})
