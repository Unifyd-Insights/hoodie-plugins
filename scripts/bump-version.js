const fs = require('fs')
const path = require('path')

const version = process.argv[2]
if (!version) {
  console.error('Usage: node scripts/bump-version.js <version>')
  process.exit(1)
}

const ROOT = path.join(__dirname, '..')

// Each tool has its own marketplace file and its own manifest folder in every plugin.
const MARKETPLACES = [
  { file: '.claude-plugin/marketplace.json', manifestDir: '.claude-plugin' },
  { file: '.cursor-plugin/marketplace.json', manifestDir: '.cursor-plugin' }
]

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function writeJson(filePath, json) {
  fs.writeFileSync(filePath, JSON.stringify(json, null, 2) + '\n')
}

// The Claude marketplace lists sources as "./plugins/<name>"; Cursor's lists "<name>" under metadata.pluginRoot.
function pluginDir(marketplace, plugin) {
  const pluginRoot = marketplace.metadata?.pluginRoot ?? ''
  return path.join(ROOT, pluginRoot, plugin.source)
}

for (const { file, manifestDir } of MARKETPLACES) {
  const marketplacePath = path.join(ROOT, file)
  if (!fs.existsSync(marketplacePath)) continue

  const marketplace = readJson(marketplacePath)
  // Write every version field the file has. With neither, add one where this format keeps it.
  const hasTopVersion = 'version' in marketplace
  const hasMetadataVersion = marketplace.metadata && 'version' in marketplace.metadata
  if (hasTopVersion) marketplace.version = version
  if (hasMetadataVersion) marketplace.metadata.version = version
  if (!hasTopVersion && !hasMetadataVersion) {
    if (marketplace.metadata) marketplace.metadata.version = version
    else marketplace.version = version
  }

  for (const plugin of marketplace.plugins || []) {
    plugin.version = version

    // A source can also be an object (a GitHub repo or URL). Its manifest lives outside this
    // repo, so only the marketplace entry is bumped.
    if (typeof plugin.source !== 'string') continue

    const manifestPath = path.join(pluginDir(marketplace, plugin), manifestDir, 'plugin.json')
    if (!fs.existsSync(manifestPath)) {
      console.error(`Missing ${path.relative(ROOT, manifestPath)} for plugin "${plugin.name}"`)
      process.exit(1)
    }
    const manifest = readJson(manifestPath)
    manifest.version = version
    writeJson(manifestPath, manifest)
  }

  writeJson(marketplacePath, marketplace)
}

console.log(`Bumped every plugin to ${version}`)
