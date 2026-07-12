/**
 * Generate PWA PNG icons from the SVG source icon.
 *
 * Usage: node scripts/generate-icons.js
 *
 * This script reads public/icon.svg and generates:
 *   - public/icon-192x192.png
 *   - public/icon-512x512.png
 *   - public/apple-touch-icon.png (180x180 — iOS standard)
 */

import sharp from 'sharp'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const publicDir = resolve(root, 'public')

const SVG_PATH = resolve(publicDir, 'icon.svg')

if (!existsSync(SVG_PATH)) {
  console.error(`❌ Source SVG not found at ${SVG_PATH}`)
  process.exit(1)
}

const sizes = [
  { name: 'icon-192x192.png', size: 192 },
  { name: 'icon-512x512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
]

const svgBuffer = readFileSync(SVG_PATH)

async function generate() {
  for (const { name, size } of sizes) {
    const outPath = resolve(publicDir, name)
    try {
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(outPath)
      console.log(`✅ Generated ${name} (${size}x${size})`)
    } catch (err) {
      console.error(`❌ Failed to generate ${name}:`, err.message)
    }
  }

  // Also add to .gitignore if not already present
  const gitignorePath = resolve(root, '.gitignore')
  if (existsSync(gitignorePath)) {
    const gitignore = readFileSync(gitignorePath, 'utf-8')
    const patternsToAdd = [
      '\n# Generated PWA icons (from public/icon.svg)\n/public/icon-*.png\n/public/apple-touch-icon.png\n'
    ]
    for (const pattern of patternsToAdd) {
      if (!gitignore.includes(pattern.trim())) {
        writeFileSync(gitignorePath, gitignore + pattern, 'utf-8')
        console.log(`📝 Added gitignore entry for generated icons`)
      }
    }
  }

  console.log('\n🎉 Done! Icons are ready in the public/ directory.')
}

generate().catch((err) => {
  console.error('Fatal error:', err)
  process.exit(1)
})
