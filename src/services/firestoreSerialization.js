const NESTED_ARRAY_FIELD = '__bilsemNestedArrayJson';

export function encodeFirestoreData(value) {
  if (Array.isArray(value)) {
    if (value.some(Array.isArray)) {
      return { [NESTED_ARRAY_FIELD]: JSON.stringify(value) };
    }
    return value.map(encodeFirestoreData);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, encodeFirestoreData(child)])
    );
  }
  return value;
}

export function decodeFirestoreData(value) {
  if (Array.isArray(value)) return value.map(decodeFirestoreData);
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 1 && typeof value[NESTED_ARRAY_FIELD] === 'string') {
      try {
        return JSON.parse(value[NESTED_ARRAY_FIELD]);
      } catch (cause) {
        const error = new Error('Firestore iç içe dizi verisi çözümlenemedi.');
        error.cause = cause;
        throw error;
      }
    }
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, decodeFirestoreData(child)])
    );
  }
  return value;
}
