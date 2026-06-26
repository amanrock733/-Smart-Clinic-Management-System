import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logFile = process.argv[2];
const command = process.argv.slice(3);

if (!logFile || command.length === 0) {
  console.error('Usage: node scripts/run-command.mjs <log-file> <command> [args...]');
  process.exit(1);
}

const logPath = path.join(__dirname, '..', logFile);
const logStream = createWriteStream(logPath, { flags: 'a' });

const child = spawn(command[0], command.slice(1), {
  cwd: path.join(__dirname, '..'),
  stdio: ['inherit', 'pipe', 'pipe'],
  shell: process.platform === 'win32',
});

const writeChunk = (chunk) => {
  const text = chunk.toString();
  process.stdout.write(text);
  logStream.write(text);
};

child.stdout.on('data', writeChunk);
child.stderr.on('data', (chunk) => {
  const text = chunk.toString();
  process.stderr.write(text);
  logStream.write(text);
});

child.on('exit', (code, signal) => {
  logStream.end();
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});

child.on('error', (error) => {
  console.error(error.message);
  logStream.end();
  process.exit(1);
});
