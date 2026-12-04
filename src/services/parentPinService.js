function encodeHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hashPin(pin, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Bu tarayıcı güvenli PIN kilidini desteklemiyor.');
  }
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return encodeHex(new Uint8Array(digest));
}

function isValidPin(pin) {
  return /^\d{4}$/.test(pin);
}

export async function createParentPinCredential(pin) {
  if (!isValidPin(pin)) throw new Error('PIN 4 rakamdan oluşmalıdır.');
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Güvenli PIN oluşturmak için tarayıcı desteği gerekli.');
  }

  const salt = encodeHex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
  return {
    parentPinSalt: salt,
    parentPinHash: await hashPin(pin, salt),
  };
}

export async function verifyParentPin(pin, credential) {
  if (!isValidPin(pin) || !credential?.parentPinSalt || !credential?.parentPinHash) {
    return false;
  }
  const actualHash = await hashPin(pin, credential.parentPinSalt);
  if (actualHash.length !== credential.parentPinHash.length) return false;
  let difference = 0;
  for (let index = 0; index < actualHash.length; index += 1) {
    difference |= actualHash.charCodeAt(index) ^ credential.parentPinHash.charCodeAt(index);
  }
  return difference === 0;
}
