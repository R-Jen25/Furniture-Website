const { spawnSync } = require('child_process');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL must be configured in the repository root .env file.');
  process.exit(1);
}

const prismaCli = path.resolve(__dirname, '../../node_modules/prisma/build/index.js');
const result = spawnSync(process.execPath, [prismaCli, ...process.argv.slice(2)], {
  cwd: path.resolve(__dirname, '../..'),
  env: process.env,
  stdio: 'inherit',
});

if (result.error) {
  console.error('Failed to launch Prisma CLI:', result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
