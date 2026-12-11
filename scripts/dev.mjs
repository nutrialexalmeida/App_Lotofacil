// Sobe o backend (porta 3000) e o frontend com recarga automática (porta 5173) juntos.
import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const filhos = ['backend', 'frontend'].map((pasta) => spawn(npm, ['run', 'dev', '--workspace', pasta], { stdio: 'inherit' }));
const encerrar = () => filhos.forEach((f) => f.kill());
process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
filhos.forEach((f) => f.on('exit', encerrar));
