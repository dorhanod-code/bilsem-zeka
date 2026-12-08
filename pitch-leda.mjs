import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

// 1.12 = hafif ince, 1.15 = ideal 7-9 yaş çocuk tonu, 1.18 = daha ince/küçük çocuk
const PITCH_FACTOR = 1.18;

const LEDA_DIR = path.resolve('public/audio/leda');
const BACKUP_DIR = path.resolve('backup_leda_orijinal');

if (!fs.existsSync(LEDA_DIR)) {
  console.error('public/audio/leda klasörü bulunamadı.');
  process.exit(1);
}

// İlk çalıştırmada orijinal dosyaları yedekle (tekrar denemelerde ses kalitesi bozulmaz)
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const originals = fs.readdirSync(LEDA_DIR).filter((f) => f.toLowerCase().endsWith('.wav'));
  for (const file of originals) {
    fs.copyFileSync(path.join(LEDA_DIR, file), path.join(BACKUP_DIR, file));
  }
  console.log(`Orijinal ${originals.length} dosya 'backup_leda_orijinal' klasörüne yedeklendi.`);
}

const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.toLowerCase().endsWith('.wav'));

function getWavSampleRate(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length >= 28 && buf.toString('ascii', 0, 4) === 'RIFF') {
    const sr = buf.readUInt32LE(24);
    if (sr >= 8000 && sr <= 96000) return sr;
  }
  return 24000;
}

const tempo = (1 / PITCH_FACTOR).toFixed(4);
let ok = 0;

for (const file of files) {
  const inputPath = path.join(BACKUP_DIR, file);
  const outputPath = path.join(LEDA_DIR, file);
  const sr = getWavSampleRate(inputPath);
  const newRate = Math.round(sr * PITCH_FACTOR);
  const filter = `asetrate=${newRate},aresample=${sr},atempo=${tempo}`;

  execFileSync(
    ffmpegPath,
    ['-y', '-i', inputPath, '-af', filter, outputPath],
    { stdio: 'ignore' }
  );
  ok++;
  process.stdout.write(`\rİşlenen: ${ok}/${files.length} (${file})   `);
}

console.log(`\nTamamlandı! ${ok} Leda ses dosyası çocuk tonuna uyarlandı (oran: ${PITCH_FACTOR}).`);