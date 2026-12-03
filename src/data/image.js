// Shrinks a photo before it is stored with a report so it fits comfortably in local storage.

export async function shrinkImage(file, maxSide = 720, quality = 0.62) {
  if (!file.type.startsWith('image/')) throw new Error('not-image');
  if (file.size > 15 * 1024 * 1024) throw new Error('too-large');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', quality);
}
