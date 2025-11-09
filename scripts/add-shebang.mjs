import { readFileSync, writeFileSync } from "fs"

const file = "dist/index.js"
const content = readFileSync(file, "utf-8")
// Only add shebang if it doesn't already exist
if (!content.startsWith("#!/usr/bin/env node")) {
  writeFileSync(file, "#!/usr/bin/env node\n" + content)
}

