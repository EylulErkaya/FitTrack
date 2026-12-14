// dist/ klasörünü olduğu gibi gh-pages dalına gönderir.
// (gh-pages paketi node_modules adlı klasörleri atladığı için Expo'nun
//  assets/node_modules/... altındaki font dosyaları yayına çıkmıyordu.)
import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

if (!existsSync('dist/index.html')) {
  console.error('Önce npm run build:web çalıştırın.');
  process.exit(1);
}

const index = resolve('.git', 'gh-pages-index');
const env = { ...process.env, GIT_INDEX_FILE: index };
const git = cmd => execSync(`git ${cmd}`, { env }).toString().trim();

rmSync(index, { force: true });
git('--work-tree=dist add -A -f .');
const tree = git('write-tree');
const commit = git(`commit-tree ${tree} -m "Web sürümünü yayınla"`);
rmSync(index, { force: true });

execSync(`git push -f origin ${commit}:refs/heads/gh-pages`, { stdio: 'inherit' });
console.log('Yayınlandı: gh-pages');
