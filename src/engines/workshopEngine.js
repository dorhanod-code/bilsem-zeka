function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeWorkshopRound(gameId, grade, level, roundIndex) {
  const size = level <= 2 ? 3 : 4;

  if (gameId === 'rotate_look') {
    const marked = shuffle(Array.from({ length: size * size }, (_, i) => i))
      .slice(0, Math.min(size * size - 1, 2 + level));
    const answer = marked.map((index) => {
      const row = Math.floor(index / size);
      const col = index % size;
      return col * size + (size - 1 - row);
    });
    return {
      size,
      marked,
      answer,
      hint: 'Sağa dönüşte satır ve sütun yer değiştirir: sol üst köşe sağ üst köşeye gelir.',
    };
  }

  if (gameId === 'constellation') {
    const count = Math.min(size * size - 1, grade >= 3 ? 4 + level : 3 + level);
    return {
      size,
      sequence: shuffle(Array.from({ length: size * size }, (_, i) => i)).slice(0, count),
      hint: 'Yıldızların yanma sırasını 1’den itibaren zihninde tut.',
    };
  }

  if (gameId === 'memory_wheel') {
    const count = Math.min(
      grade === 1 ? 2 + level : grade === 2 ? 3 + level : grade === 3 ? 4 + level : 5 + level,
      grade === 1 ? 5 : grade === 2 ? 6 : grade === 3 ? 7 : 8
    );
    return {
      numbers: Array.from({ length: count }, (_, i) => ((roundIndex + i * 3 + level * 2) % 9) + 1),
      hint: `${count} sayıyı soldan sağa aynı sırayla yaz.`,
    };
  }

  if (gameId === 'balance_scale') {
    const left = 3 + ((roundIndex + level) % 5);
    const right = 3 + ((roundIndex * 2 + level) % 5);
    const answer = left === right ? 'equal' : left > right ? 'left' : 'right';
    return {
      left,
      right,
      answer,
      hint: 'İki taraftaki nesne sayısı ve ağırlıklarını karşılaştır.',
    };
  }

  const tones = ['A', 'B', 'C', 'D'];
  const sequenceLength = 3 + level;
  return {
    size,
    sequence: Array.from({ length: sequenceLength }, (_, i) =>
      tones[(roundIndex + i * (level % 2 ? 1 : 2)) % tones.length]
    ),
    tones,
    hint: 'Her notayı yeniden çalmak için önceki sırayı izleyebilirsin.',
  };
}
