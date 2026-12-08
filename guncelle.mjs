import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';

// Asla üzerine yazılmayacak kritik src/ dosyaları
const PROTECTED_SRC_FILES = [
  'config/voices.js',
  'services/voiceService.js',
  'services/storageService.js',
  'services/adminService.js',
];

const downloadsDir = path.join(os.homedir(), 'Downloads');
const projectSrcDir = path.resolve('src');

// 1. İndirilenler klasöründeki en yeni .zip dosyasını bul
const zipFiles = fs
  .readdirSync(downloadsDir)
  .filter((f) => f.toLowerCase().endsWith('.zip'))
  .map((f) => {
    const full = path.join(downloadsDir, f);
    return { name: f, full, mtime: fs.statSync(full).mtimeMs };
  })
  .sort((a, b) => b.mtime - a.mtime);

if (zipFiles.length === 0) {
  console.error('İndirilenler (Downloads) klasöründe hiç .zip dosyası bulunamadı.');
  process.exit(1);
}

const latestZip = zipFiles[0];
console.log(`Bulunan en son ZIP: ${latestZip.name}`);

// 2. Geçici klasöre aç
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bilsem-zip-'));

try {
  execFileSync('tar', ['-xf', latestZip.full, '-C', tempDir], { stdio: 'ignore' });

  // ZIP içindeki src klasörünü bul (doğrudan kökte veya bir alt klasörde olabilir)
  function findSrcDir(dir) {
    const direct = path.join(dir, 'src');
    if (fs.existsSync(direct) && fs.statSync(direct).isDirectory()) return direct;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        const nested = path.join(dir, entry.name, 'src');
        if (fs.existsSync(nested) && fs.statSync(nested).isDirectory()) return nested;
      }
    }
    return null;
  }

  const zipSrcDir = findSrcDir(tempDir);
  if (!zipSrcDir) {
    console.error('ZIP içinde "src" klasörü bulunamadı.');
    process.exit(1);
  }

  // 3. Korunan dosyaları geçici klasörden sil ki projenizdekiler ezilmesin
  for (const relPath of PROTECTED_SRC_FILES) {
    const target = path.join(zipSrcDir, relPath);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { force: true });
      console.log(`Korundu (atlanıyor): src/${relPath}`);
    }
  }

  // 4. Kalan güncel src dosyalarını projenize kopyala
  fs.cpSync(zipSrcDir, projectSrcDir, { recursive: true, force: true });
  console.log('\nGüncelleme tamamlandı! Değişen dosyalar:\n');

  const status = execSync('git status -s', { encoding: 'utf8' });
  console.log(status || '(Hiçbir dosya değişmedi)');
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}