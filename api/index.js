let appPromise;

async function getApp() {
  if (!appPromise) {
    appPromise = import('../src/server/index.js').then((module) => module.app);
  }
  return appPromise;
}

module.exports = async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
};
