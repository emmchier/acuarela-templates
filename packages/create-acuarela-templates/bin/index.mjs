#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import { spawn } from 'node:child_process';
import minimist from 'minimist';
import prompts from 'prompts';
import pc from 'picocolors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function logInfo(msg){ console.log(pc.cyan('i'), msg); }
function logOk(msg){ console.log(pc.green('✔'), msg); }
function logWarn(msg){ console.log(pc.yellow('!'), msg); }
function logErr(msg){ console.log(pc.red('✖'), msg); }

function detectPM(){
  const ua = process.env.npm_config_user_agent || '';
  if (ua.startsWith('pnpm')) return 'pnpm';
  if (ua.startsWith('yarn')) return 'yarn';
  if (ua.startsWith('bun')) return 'bun';
  return 'npm';
}

async function ensureDir(dir){ await fs.mkdir(dir, { recursive: true }); }
async function cpDir(src, dest){ await fs.cp(src, dest, { recursive: true }); }
function run(cmd, args, opts){
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit', ...opts });
    child.on('close', (code) => code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(' ')} exited with ${code}`)));
  });
}

(async function main(){
  const argv = minimist(process.argv.slice(2), {
    boolean: ['install'],
    string: ['pm', 'dir', 'store'],
    alias: { i: 'install' },
    default: { dir: 'src/features/todo' }
  });

  const [command, template] = argv._;
  if (!command || command !== 'add') {
    console.log(pc.bold(
      `\nUsage: npm create acuarela-templates@latest -- add <template>` +
      ` [--store=zustand] [--dir=src/features/todo] [--install] [--pm=npm|pnpm|yarn|bun]\n`
    ));
    process.exit(1);
  }

  if (!template || template !== 'todo-list') {
    logErr('Template soportado: todo-list');
    process.exit(1);
  }

  let store = argv.store;
  if (!store) {
    const ans = await prompts({
      type: 'select', name: 'store', message: 'Elegí la variante de store',
      choices: [
        { title: 'zustand', value: 'zustand' },
        // { title: 'none (próximamente)', value: 'none', disabled: true },
      ]
    });
    store = ans.store;
  }
  if (store !== 'zustand') { logErr('Por ahora solo soportado: --store=zustand'); process.exit(1); }

  const destDir = path.resolve(process.cwd(), argv.dir);
  const templateDir = path.resolve(__dirname, '..', 'templates', 'todo-list', 'react-vite', `store-${store}`);

  await ensureDir(destDir);
  logInfo(`Copiando plantilla → ${pc.bold(path.relative(process.cwd(), destDir))}`);
  await cpDir(templateDir, destDir);
  logOk('Archivos copiados');

  let doInstall = argv.install;
  if (typeof doInstall === 'undefined') {
    const ans = await prompts({ type: 'confirm', name: 'install', message: '¿Instalar dependencias ahora?', initial: true });
    doInstall = ans.install;
  }

  if (doInstall) {
    const pm = argv.pm || detectPM();
    logInfo(`Instalando deps con ${pm}...`);
    const deps = ['zustand', '@dnd-kit/core', '@dnd-kit/sortable', '@dnd-kit/utilities', 'lucide-react'];
    try {
      if (pm === 'npm') await run('npm', ['i', ...deps], { cwd: process.cwd() });
      else if (pm === 'pnpm') await run('pnpm', ['add', ...deps], { cwd: process.cwd() });
      else if (pm === 'yarn') await run('yarn', ['add', ...deps], { cwd: process.cwd() });
      else if (pm === 'bun') await run('bun', ['add', ...deps], { cwd: process.cwd() });
      logOk('Dependencias instaladas');
    } catch (e) {
      logWarn(`Falló la instalación automática. Instalá manualmente: ${deps.join(' ')}`);
    }
  }

  console.log('\nSiguientes pasos:');
  console.log(`  1. Importá el componente en tu app (ej. Vite):`);
  console.log(pc.gray(
    `     import TodoList from '${path.posix.join(path.relative(process.cwd(), destDir).replace(/\\\\/g,'/'), 'TodoList').replace(/^\./, './')}';`
  ));
  console.log(pc.gray(
    `     import '${path.posix.join(path.relative(process.cwd(), destDir).replace(/\\\\/g,'/'), 'todo.css').replace(/^\./, './')}';`
  ));
  console.log('  2. Colocá <TodoList /> en tu UI.\n');
})();