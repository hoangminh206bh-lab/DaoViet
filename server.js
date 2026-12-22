'use strict';

const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = path.resolve(__dirname);

app.disable('x-powered-by');

// Do not expose repo internals, scripts, or server metadata over HTTP.
const BLOCKED_PATH = /^\/(?:node_modules|scripts|docs|tmp|\.git|\.github)(?:\/|$)|^\/(?:package(?:-lock)?\.json|server\.js|metadata\.json|_config\.yml)$/i;

app.use((req, res, next) => {
  let decodedPath = req.path;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch (_) {
    return res.status(400).send('Bad Request');
  }
  if (BLOCKED_PATH.test(decodedPath)) {
    return res.status(404).sendFile(path.join(ROOT_DIR, '404.html'));
  }
  next();
});

app.use(express.static(ROOT_DIR, {
  dotfiles: 'ignore',
  index: ['index.html'],
  extensions: ['html']
}));

app.use((req, res) => {
  res.status(404).sendFile(path.join(ROOT_DIR, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Dạo Việt server listening at http://${HOST}:${PORT}`);
});
