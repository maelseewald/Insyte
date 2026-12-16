import { defineConfig } from 'vitest/config'
import path from 'node:path'

// Gleicher Alias wie in tsconfig.json, damit Tests dieselben Importe nutzen.
export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname) } },
  test: { include: ['lib/**/*.test.ts'] },
})
