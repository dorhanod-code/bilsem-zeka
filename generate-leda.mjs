import fs from "fs";
import path from "path";

function loadApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  if (fs.existsSync(".env")) {
    const envText = fs.readFileSync(".env", "utf8");
    const match = envText.match(/^GEMINI_API_KEY=(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

const API_KEY = loadApiKey();
if (!API_KEY) {
  console.error("Hata: .env dosyasında GEMINI_API_KEY bulunamadı.");
  process.exit(1);
}

const VOICE_NAME = "Leda";
const OUTPUT_DIR = path.join("public", "audio", "leda");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const CLIPS = [
  ["welcome_owl.wav", "Neşeli ve sıcak bir çocuk sesiyle söyle: Merhaba küçük kâşif! Bugün hangi maceraya başlayalım?"],
  ["welcome_general.wav", "Neşeli ve heyecanlı söyle: Hoş geldin! Zeka atölyesinde seni harika oyunlar bekliyor."],
  ["select_profile.wav", "Gülümseyerek söyle: Başlamak için kendi profilini seçebilirsin."],
  ["correct_1.wav", "Coşkulu ve neşeli söyle: Harika yakaladın! Süper dikkat!"],
  ["correct_2.wav", "Teşvik edici ve neşeli söyle: Çok güzel düşündün, tebrikler!"],
  ["correct_3.wav", "Heyecanla söyle: Muhteşem! Doğru cevabı hemen buldun!"],
  ["correct_4.wav", "Sıcak ve neşeli söyle: Aferin sana, tam bir kâşif gibisin!"],
  ["correct_5.wav", "Enerjik söyle: Bunu çok hızlı çözdün, harikasın!"],
  ["wrong_1.wav", "Şefkatli ve cesaretlendirici söyle: Çok yaklaştın! Bir kez daha dikkatlice bakalım."],
  ["wrong_2.wav", "Yumuşak ve destekleyici söyle: Harika bir denemeydi, şekillerin yönüne dikkat edelim mi?"],
  ["wrong_3.wav", "Sakin ve umut verici söyle: Sorun değil, biraz daha yakından bakınca bulacaksın!"],
  ["prompt_matrix.wav", "Net ve anlaşılır söyle: Soru işaretinin yerine hangi şekil gelmelidir?"],
  ["prompt_odd.wav", "Net ve merak uyandırıcı söyle: Diğerlerinden farklı olan şekli bul!"],
  ["prompt_pattern.wav", "Net ve anlaşılır söyle: Deseni tamamlayan doğru parçayı seç!"],
  ["prompt_memory.wav", "Dikkat çekici söyle: Şekilleri dikkatlice izle ve sırasını hatırla!"],
  ["prompt_shadow.wav", "Net ve anlaşılır söyle: Üstteki şeklin doğru gölgesini bul!"],
  ["prompt_rotation.wav", "Net ve anlaşılır söyle: Bu şekil döndürüldüğünde hangisi gibi görünür?"],
  ["prompt_symmetry.wav", "Net ve anlaşılır söyle: Şeklin ayna görüntüsünü tamamlayan parçayı seç!"],
  ["prompt_cube.wav", "Net ve anlaşılır söyle: Bu küp açıldığında veya katlandığında hangisi oluşur?"],
  ["prompt_count.wav", "Tane tane ve anlaşılır söyle: Şekilde toplam kaç tane parça olduğunu dikkatlice say!"],
  ["finish_great.wav", "Kutlama havasında neşeyle söyle: Tebrikler! Bu bölümü başarıyla tamamladın!"],
];

function pcmToWav(pcmBuffer, sampleRate = 24000) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateClip(prompt, outPath) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: VOICE_NAME },
          },
        },
      },
    }),
  });

  if (res.status === 429) throw new Error("QUOTA_429");
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

  const data = await res.json();
  const base64Audio = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("API ses verisi döndürmedi.");

  fs.writeFileSync(outPath, pcmToWav(Buffer.from(base64Audio, "base64"), 24000));
}

async function main() {
  let createdCount = 0;
  for (const [filename, prompt] of CLIPS) {
    const outPath = path.join(OUTPUT_DIR, filename);
    if (fs.existsSync(outPath)) {
      console.log(`Atlandı (zaten var): ${filename}`);
      continue;
    }
    console.log(`Leda üretiliyor: ${filename}...`);
    try {
      await generateClip(prompt, outPath);
      createdCount++;
      console.log(`Kaydedildi: ${outPath}`);
      await sleep(7000);
    } catch (err) {
      if (err.message === "QUOTA_429") {
        console.log(`\nGünlük kota doldu (Bugün ${createdCount} dosya üretildi). Kalanlar için yarın tekrar çalıştırabilirsiniz.`);
        process.exit(0);
      }
      console.error(`Hata (${filename}):`, err.message);
      process.exit(1);
    }
  }
  console.log(`\nTamamlandı! Tüm Leda sesleri '${OUTPUT_DIR}' klasörüne kaydedildi.`);
}

main();