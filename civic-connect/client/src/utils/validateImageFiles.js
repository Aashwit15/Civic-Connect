const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_COUNT = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Validates client-side image selections before sending them to Multer.
 * The backend repeats these checks; browser validation is only a usability aid.
 */
export function validateImageFiles(fileList) {
  const files = Array.from(fileList || []);

  if (files.length > MAX_FILE_COUNT) {
    return { files: [], error: `Choose no more than ${MAX_FILE_COUNT} images.` };
  }

  const unsupportedFile = files.find((file) => !ALLOWED_IMAGE_TYPES.has(file.type));
  if (unsupportedFile) {
    return { files: [], error: 'Only JPG, PNG and WEBP images are allowed.' };
  }

  const oversizedFile = files.find((file) => file.size > MAX_FILE_SIZE);
  if (oversizedFile) {
    return { files: [], error: 'Each image must be 5 MB or smaller.' };
  }

  return { files, error: '' };
}
