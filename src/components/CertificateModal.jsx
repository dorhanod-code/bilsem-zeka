import { useRef, useState } from 'react';
import { X, Printer, Download } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { buildCertificateSummary } from '../services/bilsemAnalytics';

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currentY);
  return currentY;
}

function renderCertificatePng(cert, customNote) {
  const width = 1600;
  const height = 1130;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Ivory parchment background
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, width, height);

  // Subtle radial warmth
  const grad = ctx.createRadialGradient(width / 2, height / 2, 120, width / 2, height / 2, 900);
  grad.addColorStop(0, 'rgba(255, 253, 247, 0)');
  grad.addColorStop(1, 'rgba(241, 234, 214, 0.45)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer navy border
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 8;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Inner antique gold border
  ctx.strokeStyle = '#b4832c';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(62, 62, width - 124, height - 124);

  // Hairline inner accent
  ctx.strokeStyle = 'rgba(180, 131, 44, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Corner diamonds
  const corners = [
    [62, 62],
    [width - 62, 62],
    [62, height - 62],
    [width - 62, height - 62],
  ];
  ctx.fillStyle = '#b4832c';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 10, cy);
    ctx.closePath();
    ctx.fill();
  });

  // Top crest circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(width / 2, 152, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d4a34a';
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', width / 2, 154);
  ctx.restore();

  // Header kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('BİLSEM ZEKA ATÖLYESİ  ·  BİLİŞSEL GELİŞİM PROGRAMI', width / 2, 232);

  // Main title
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 58px Georgia, "Times New Roman", serif';
  ctx.fillText('BAŞARI VE GELİŞİM SERTİFİKASI', width / 2, 306);

  // Gold divider rule
  ctx.strokeStyle = '#b4832c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 220, 336);
  ctx.lineTo(width / 2 + 220, 336);
  ctx.stroke();

  // Intro line
  ctx.fillStyle = '#475569';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Bu belge, dikkat, örüntü ve üst düzey düşünme çalışmalarındaki özverisi dolayısıyla', width / 2, 396);

  // Student name
  ctx.fillStyle = '#1e1b4b';
  ctx.font = 'bold 66px Georgia, "Times New Roman", serif';
  ctx.fillText(cert.studentName, width / 2, 480);

  // Grade & Program line
  ctx.fillStyle = '#475569';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${cert.gradeLabel}  ·  ${cert.programLabel}  ·  Ünvan: ${cert.rankName}`, width / 2, 534);

  // Description / Custom note
  ctx.fillStyle = '#334155';
  ctx.font = 'italic 24px Georgia, serif';
  const noteText =
    customNote.trim() ||
    `${cert.strongestLabel} alanındaki güçlü performansı ve düzenli çalışma disipliniyle takdir edilmeye hak kazanmıştır.`;
  drawWrappedText(ctx, noteText, width / 2, 598, 1140, 36);

  // Metrics strip (4 crisp columns, hairline dividers)
  const boxY = 708;
  const boxH = 140;
  const boxX = 140;
  const boxW = width - 280;
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#d6cbb3';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  const metrics = [
    { label: 'TOPLAM ÇÖZÜLEN', value: `${cert.totalSolved} Soru` },
    { label: 'GENEL DOĞRULUK', value: `%${cert.overallAccuracy}` },
    { label: 'TOPLAM YILDIZ', value: `${cert.stars} ⭐` },
    {
      label: 'HAZIRLIK DÜZEYİ',
      value: cert.hasEnoughData ? `${cert.readinessIndex}/100` : 'Keşif Aşaması',
    },
  ];
  const colW = boxW / metrics.length;
  metrics.forEach((m, i) => {
    const cx = boxX + colW * i + colW / 2;
    if (i > 0) {
      ctx.beginPath();
      ctx.moveTo(boxX + colW * i, boxY + 24);
      ctx.lineTo(boxX + colW * i, boxY + boxH - 24);
      ctx.strokeStyle = '#d6cbb3';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = '#64748b';
    ctx.font = '700 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(m.label, cx, boxY + 48);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillText(m.value, cx, boxY + 98);
  });

  // Footer signature blocks
  const footY = 964;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  ctx.moveTo(200, footY);
  ctx.lineTo(520, footY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width - 520, footY);
  ctx.lineTo(width - 200, footY);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(cert.issueDate, 360, footY - 14);
  ctx.fillText('BİLSEM Zeka Atölyesi', width - 360, footY - 14);

  ctx.fillStyle = '#64748b';
  ctx.font = '16px system-ui, -apple-system, sans-serif';
  ctx.fillText('Düzenlenme Tarihi', 360, footY + 28);
  ctx.fillText(`Belge No: ${cert.serialCode}`, width - 360, footY + 28);

  return canvas.toDataURL('image/png');
}

export function CertificateModal({ profile, analytics, onClose }) {
  useEscapeKey(onClose);
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef);

  const cert = buildCertificateSummary(profile, analytics);
  const [customNote, setCustomNote] = useState(
    `${cert.strongestLabel} alanındaki güçlü performansı ve düzenli çalışma disipliniyle takdir edilmeye hak kazanmıştır.`
  );
  const [downloadStatus, setDownloadStatus] = useState('');

  const handleDownloadPng = () => {
    const dataUrl = renderCertificatePng(cert, customNote);
    if (!dataUrl) {
      setDownloadStatus('Görsel oluşturulamadı. Yazdır seçeneğini kullanabilirsiniz.');
      return;
    }
    const safeName = cert.studentName
      .toLowerCase()
      .replace(/[^a-z0-9ğüşıöç]+/gi, '-')
      .replace(/^-|-$/g, '');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `bilsem-sertifika-${safeName || 'ogrenci'}.png`;
    link.click();
    setDownloadStatus('Sertifika PNG olarak indirildi.');
  };

  return (
    <div className="certificate-print-backdrop fixed inset-0 z-[60] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-modal-title"
        className="certificate-print-dialog bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 p-5 sm:p-6 my-auto space-y-5"
      >
        <div className="print-hide flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 id="certificate-modal-title" className="text-lg font-extrabold text-slate-900">
              Başarı ve Gelişim Sertifikası
            </h2>
            <p className="text-xs text-slate-500">
              Veli notunu özelleştirin, PNG görsel olarak indirin veya doğrudan yazdırın.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <Download size={15} /> PNG İndir
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              <Printer size={15} /> Yazdır / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Sertifika penceresini kapat"
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="print-hide space-y-1.5">
          <label htmlFor="certificate-note" className="block text-xs font-bold text-slate-600">
            Sertifika Açıklaması / Veli Notu
          </label>
          <input
            id="certificate-note"
            type="text"
            maxLength={170}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-indigo-500"
          />
          {downloadStatus && (
            <p role="status" className="text-xs font-semibold text-emerald-700">
              {downloadStatus}
            </p>
          )}
        </div>

        {/* Certificate Sheet */}
        <div className="certificate-sheet relative bg-[#fffdf7] border-4 border-slate-900 p-3 sm:p-4 shadow-sm">
          <div className="border-2 border-[#b4832c] p-6 sm:p-10 text-center space-y-6 relative">
            {/* Corner ornaments */}
            <span aria-hidden="true" className="absolute -top-1.5 -left-1.5 w-3 h-3 rotate-45 bg-[#b4832c]" />
            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 w-3 h-3 rotate-45 bg-[#b4832c]" />
            <span aria-hidden="true" className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rotate-45 bg-[#b4832c]" />
            <span aria-hidden="true" className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rotate-45 bg-[#b4832c]" />

            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-slate-900 border-2 border-[#d4a34a] text-amber-200 flex items-center justify-center text-2xl font-serif">
                ★
              </div>
              <div className="text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-slate-500">
                BİLSEM Zeka Atölyesi · Bilişsel Gelişim Programı
              </div>
              <h3 className="font-serif text-2xl sm:text-4xl font-bold tracking-wide text-slate-950">
                BAŞARI VE GELİŞİM SERTİFİKASI
              </h3>
              <div className="w-40 h-0.5 bg-[#b4832c]" />
            </div>

            <div className="space-y-2.5 max-w-2xl mx-auto">
              <p className="font-serif text-sm sm:text-base text-slate-600">
                Bu belge, dikkat, örüntü ve üst düzey düşünme çalışmalarındaki özverisi dolayısıyla
              </p>
              <div className="font-serif text-3xl sm:text-5xl font-bold text-indigo-950 py-1">
                {cert.studentName}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-600">
                {cert.gradeLabel}
                <span aria-hidden="true"> · </span>
                {cert.programLabel}
                <span aria-hidden="true"> · </span>
                Ünvan: {cert.rankName}
              </div>
              <p className="font-serif italic text-sm sm:text-base text-slate-700 pt-2 leading-relaxed">
                {customNote}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#d6cbb3] bg-[#f8f5ec] divide-y sm:divide-y-0 sm:divide-x divide-[#d6cbb3] tabular-nums">
              <div className="p-3.5">
                <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                  Toplam Çözülen
                </div>
                <div className="text-xl font-black text-slate-900 mt-1">{cert.totalSolved} Soru</div>
              </div>
              <div className="p-3.5">
                <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                  Genel Doğruluk
                </div>
                <div className="text-xl font-black text-slate-900 mt-1">%{cert.overallAccuracy}</div>
              </div>
              <div className="p-3.5">
                <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                  Toplam Yıldız
                </div>
                <div className="text-xl font-black text-slate-900 mt-1">{cert.stars} ⭐</div>
              </div>
              <div className="p-3.5">
                <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                  Hazırlık Düzeyi
                </div>
                <div className="text-xl font-black text-slate-900 mt-1">
                  {cert.hasEnoughData ? `${cert.readinessIndex}/100` : 'Keşif'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-6 max-w-2xl mx-auto text-xs sm:text-sm">
              <div className="space-y-1">
                <div className="font-semibold text-slate-800 pb-1 border-b border-slate-400">
                  {cert.issueDate}
                </div>
                <div className="text-slate-500 text-xs">Düzenlenme Tarihi</div>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-800 pb-1 border-b border-slate-400">
                  BİLSEM Zeka Atölyesi
                </div>
                <div className="text-slate-500 text-xs font-mono">Belge No: {cert.serialCode}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
