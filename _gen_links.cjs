const fs = require('fs')
const d = JSON.parse(fs.readFileSync('./public/static/contentIndex.json', 'utf-8'))
const keys = Object.keys(d)
  .filter(k => k.startsWith('04_Knowledge'))
  .map(k => k.replace(/\.md$/, ''))
  .filter(k => !k.endsWith('/__Index__') && !k.endsWith('/__Index__'))
  .sort()

// Group by category
const cats = {}
for (const k of keys) {
  const parts = k.split('/')
  const cat = parts[1]
  if (!cats[cat]) cats[cat] = []
  cats[cat].push(k)
}

for (const [cat, items] of Object.entries(cats)) {
  console.log(`\n### ${cat}\n`)
  for (const k of items) {
    const parts = k.split('/')
    const display = parts.slice(2).join('/')
    console.log(`- [[${k}|${display}]]`)
  }
}
