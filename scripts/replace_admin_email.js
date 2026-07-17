import fs from 'fs';
import path from 'path';

function walkSync(dir, filelist = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.git' || file === 'dist' || file === 'build') continue;
    
    const filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      filelist = walkSync(filepath, filelist);
    } else {
      const ext = path.extname(filepath);
      const isEnv = path.basename(filepath).startsWith('.env');
      if (['.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.html'].includes(ext) || isEnv) {
        filelist.push(filepath);
      }
    }
  }
  return filelist;
}

const targetString = 'sme.nepalibazzar@gmail.com';
const replacementString = 'sme.nepalibazzar@gmail.com';

const projectDir = path.resolve('./');
const files = walkSync(projectDir);

let filesModified = 0;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes(targetString)) {
    const newContent = content.split(targetString).join(replacementString);
    fs.writeFileSync(file, newContent, 'utf8');
    filesModified++;
    console.log(`Updated: ${file}`);
  }
}

console.log(`\nReplacement complete. Modified ${filesModified} files.`);
