#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function generateSecret(len = 48) {
  return crypto.randomBytes(len).toString('hex');
}

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const raw = fs.readFileSync(envPath, 'utf8');
  const lines = raw.split(/\r?\n/);
  const obj = {};
  for (const line of lines) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) obj[m[1]] = m[2];
  }
  return obj;
}

function saveEnv(envPath, obj) {
  const lines = [];
  for (const k of Object.keys(obj)) {
    lines.push(`${k}=${obj[k]}`);
  }
  fs.writeFileSync(envPath, lines.join('\n') + '\n', { encoding: 'utf8', flag: 'w' });
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const envPath = path.resolve(__dirname, '..', '.env');

  const secret = generateSecret(48);

  console.log('Generated JWT secret:');
  console.log(secret);
  console.log('');

  const env = loadEnv(envPath);
  if (env.JWT_SECRET && !force) {
    console.error(`\nbackend/.env already contains JWT_SECRET. Use --force to overwrite.`);
    process.exit(1);
  }

  env.JWT_SECRET = secret;
  saveEnv(envPath, env);
  console.log(`Saved JWT_SECRET to ${envPath}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
