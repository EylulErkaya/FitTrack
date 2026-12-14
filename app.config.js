// app.json'daki ayarlar aynen kullanılır. GitHub Pages derlemesinde site
// /fittrack alt yolunda yayınlandığı için baseUrl yalnızca o zaman verilir
// (bkz. scripts/build-web.mjs). Geliştirmede uygulama kökte açılır.
module.exports = ({ config }) => ({
  ...config,
  web: {
    ...config.web,
    output: 'single',
  },
  experiments: {
    ...config.experiments,
    ...(process.env.FITTRACK_BASE_URL
      ? { baseUrl: process.env.FITTRACK_BASE_URL }
      : {}),
  },
});
