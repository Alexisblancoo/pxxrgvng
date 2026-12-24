---
type: regex
target:
  source: file
  path: index.html
pattern: 'type=["'']?reset'
flags: i
match: not_contains
---
