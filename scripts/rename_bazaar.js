import fs from 'fs';
import path from 'path';

function walkSync(dir, filelist = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      filelist = walkSync(filepath, filelist);
    } else {
      if (filepath.endsWith('.ts') || filepath.endsWith('.tsx')) {
        filelist.push(filepath);
      }
    }
  }
  return filelist;
}

const srcDir = path.resolve('./src');
const files = walkSync(srcDir);

let filesModified = 0;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  let newContent = content;

  // 1. Replace components/sastocart with components/bazaar
  newContent = newContent.replace(/components\/sastocart/g, 'components/bazaar');

  // 2. Replace any component or function with "Sastocart" in its name with "Bazaar"
  newContent = newContent.replace(/Sastocart/g, 'Bazaar');
  
  // 3. Lowercase usages as well just in case (optional, but requested import is mostly covered by #1)
  newContent = newContent.replace(/sastocart/g, 'bazaar');

  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    filesModified++;
    console.log(`Updated: ${file}`);
  }
}

console.log(`\nReplacement complete. Modified ${filesModified} files.`);
