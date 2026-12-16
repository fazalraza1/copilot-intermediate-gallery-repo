export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;

export const UPLOAD_TYPES: Record<string, string[]> = {
  'image/jpeg': ['.jpeg', '.jpg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
};

export function validateUploadSelection(
  files: File[],
  existingCount: number,
  maxFiles: number,
): { files: File[]; errors: string[] } {
  const accepted: File[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!Object.hasOwn(UPLOAD_TYPES, file.type) ||
        !UPLOAD_TYPES[file.type].includes(extension)) {
      errors.push(`${file.name}: select a JPEG, PNG, GIF, or WebP image.`);
    } else if (file.size === 0 || file.size > MAX_UPLOAD_SIZE) {
      errors.push(`${file.name}: images must be nonempty and no larger than 10MB.`);
    } else if (existingCount + accepted.length >= maxFiles) {
      errors.push(`You can select up to ${maxFiles} images. Remove an image to add another.`);
    } else {
      accepted.push(file);
    }
  }

  return { files: accepted, errors: [...new Set(errors)] };
}
