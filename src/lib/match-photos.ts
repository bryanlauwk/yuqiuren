export function validatePhotoFiles(files: Pick<File, 'type' | 'size'>[]) {
  if (!files.length) throw new Error('Choose at least one photo.');
  for (const file of files) {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) throw new Error('Choose JPG, PNG, WebP or GIF photos.');
    if (file.size > 10 * 1024 * 1024) throw new Error('Each photo must be 10 MB or smaller.');
  }
}
