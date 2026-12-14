// GitHub Pages için web sürümünü dist/ klasörüne derler.
// Kullanım: npm run build:web   (ardından npm run deploy:web)
// Firebase değerleri .env dosyasından okunur. .env.local (emülatör ayarı)
// varsa derleme durdurulur; yayınlanan site gerçek projeye bağlanmalıdır.
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';

if (existsSync('.env.local')) {
  console.error('.env.local var: emülatör ayarıyla yayın yapılmaz. Dosyayı silip tekrar deneyin.');
  process.exit(1);
}

rmSync('dist', { recursive: true, force: true });

execSync('npx expo export --platform web --clear', {
  stdio: 'inherit',
  env: { ...process.env, FITTRACK_BASE_URL: '/FitTrack' },
});

// Doğrudan açılan alt sayfalar (ör. /FitTrack/gecmis) için uygulamaya dön.
copyFileSync('dist/index.html', 'dist/404.html');
// _expo klasörünün GitHub Pages (Jekyll) tarafından atlanmaması için.
writeFileSync('dist/.nojekyll', '');

console.log('Web sürümü dist/ klasörüne derlendi.');
