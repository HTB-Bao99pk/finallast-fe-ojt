#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');
let ts;
try { ts = require('typescript'); } catch (e) { console.error('Missing dependency: typescript. Run `npm install typescript --save-dev` and retry.'); process.exit(1); }

async function walk(dir, files = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const res = path.join(dir, e.name);
    if (e.isDirectory()) {
      await walk(res, files);
    } else if (res.endsWith('.ts') || res.endsWith('.tsx')) {
      files.push(res);
    }
  }
  return files;
}

(async () => {
  try {
    const root = path.join(process.cwd(), 'src');
    const exists = await fs.stat(root).then(() => true).catch(() => false);
    if (!exists) { console.error('No src/ directory found.'); process.exit(1); }
    const files = await walk(root);
    if (files.length === 0) { console.log('No .ts/.tsx files found under src/. Nothing to do.'); return; }

    for (const file of files) {
      const rel = path.relative(root, file);
      const backupPath = path.join(process.cwd(), 'ts-backup', rel);
      await fs.mkdir(path.dirname(backupPath), { recursive: true });
      await fs.copyFile(file, backupPath);

      const source = await fs.readFile(file, 'utf8');
      const isTsx = file.endsWith('.tsx');
      const outExt = isTsx ? '.jsx' : '.js';
      const outFile = file.slice(0, -(isTsx ? 4 : 3)) + outExt;

      const result = ts.transpileModule(source, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2018,
          module: ts.ModuleKind.ESNext,
          jsx: ts.JsxEmit.Preserve,
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          removeComments: false
        },
        fileName: path.basename(file)
      });

      await fs.writeFile(outFile, result.outputText, 'utf8');
      console.log('Converted', file, '->', outFile);
    }

    console.log('\nConversion complete. Originals backed up to ts-backup/');
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
