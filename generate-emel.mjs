import fs from "fs";
import path from "path";
import pkg from "msedge-tts";

const { MsEdgeTTS, OUTPUT_FORMAT } = pkg;

const VOICE = "tr-TR-EmelNeural";
const OUTPUT_DIR = path.join("public", "audio");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const CLIPS = [
  // Karşılama ve Maskotlar
  ["welcome_owl.mp3", "Merhaba küçük kâşif! Bugün hangi maceraya başlayalım?"],
  ["welcome_general.mp3", "Hoş geldin! Zeka atölyesinde seni harika oyunlar bekliyor."],
  ["select_profile.mp3", "Başlamak için kendi profilini seçebilirsin."],

  // Doğru Cevap Övgüleri
  ["correct_1.mp3", "Harika yakaladın! Süper dikkat!"],
  ["correct_2.mp3", "Çok güzel düşündün, tebrikler!"],
  ["correct_3.mp3", "Muhteşem! Doğru cevabı hemen buldun!"],
  ["correct_4.mp3", "Aferin sana, tam bir kâşif gibisin!"],
  ["correct_5.mp3", "Bunu çok hızlı çözdün, harikasın!"],

  // Yanlış Cevap ve Teşvik
  ["wrong_1.mp3", "Çok yaklaştın! Bir kez daha dikkatlice bakalım."],
  ["wrong_2.mp3", "Harika bir denemeydi, şekillerin yönüne dikkat edelim mi?"],
  ["wrong_3.mp3", "Sorun değil, biraz daha yakından bakınca bulacaksın!"],

  // BİLSEM Soru Yönergeleri
  ["prompt_matrix.mp3", "Soru işaretinin yerine hangi şekil gelmelidir?"],
  ["prompt_odd.mp3", "Diğerlerinden farklı olan şekli bul!"],
  ["prompt_pattern.mp3", "Deseni tamamlayan doğru parçayı seç!"],
  ["prompt_memory.mp3", "Şekilleri dikkatlice izle ve sırasını hatırla!"],
  ["prompt_shadow.mp3", "Üstteki şeklin doğru gölgesini bul!"],
  ["prompt_rotation.mp3", "Bu şekil döndürüldüğünde hangisi gibi görünür?"],
  ["prompt_symmetry.mp3", "Şeklin ayna görüntüsünü tamamlayan parçayı seç!"],
  ["prompt_cube.mp3", "Bu küp açıldığında veya katlandığında hangisi oluşur?"],
  ["prompt_count.mp3", "Şekilde toplam kaç tane parça olduğunu dikkatlice say!"],

  // Test Bitişi
  ["finish_great.mp3", "Tebrikler! Bu bölümü başarıyla tamamladın!"],
];

function saveAudio(tts, text, outPath) {
  return new Promise((resolve, reject) => {
    const result = tts.toStream(text);
    const audioStream = result.audioStream || result;
    const writeStream = fs.createWriteStream(outPath);

    audioStream.pipe(writeStream);
    writeStream.on("finish", resolve);
    writeStream.on("error", reject);
    audioStream.on("error", reject);
  });
}

async function main() {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

  for (const [filename, text] of CLIPS) {
    const outPath = path.join(OUTPUT_DIR, filename);
    if (fs.existsSync(outPath)) {
      console.log(`Atlandı (zaten var): ${filename}`);
      continue;
    }
    console.log(`Üretiliyor: ${filename}...`);
    await saveAudio(tts, text, outPath);
  }

  if (typeof tts.close === "function") tts.close();
  console.log(`\nTamamlandı! Tüm sesler '${OUTPUT_DIR}' klasörüne kaydedildi.`);
}

main().catch((err) => {
  console.error("Hata:", err);
  process.exit(1);
});