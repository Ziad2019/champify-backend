export function processUploadedFiles(dto: any, files: Express.Multer.File[]) {
  if (!files?.length) return;

  for (const file of files) {
    // Handle both flat and nested fields (like "processStatus[images]")
    const fieldPath = file.fieldname.replace(']', '').split('[');
    let target = dto;
    // Find or create the target location
    for (let i = 0; i < fieldPath.length - 1; i++) {
      const part = fieldPath[i];
      target[part] = target[part] || {};
      target = target[part];
    }

    const lastKey = fieldPath[fieldPath.length - 1];
    target[lastKey] = target[lastKey] || [];
    target[lastKey].push(`${file.destination.slice(1)}/${file.filename}`);
  }

  // Flatten single-file arrays
  const flattenArrays = (obj: any) => {
    Object.keys(obj).forEach((key) => {
      if (Array.isArray(obj[key]) && obj[key].length === 1) {
        obj[key] = obj[key][0];
      } else if (typeof obj[key] === 'object') {
        flattenArrays(obj[key]);
      }
    });
  };
  flattenArrays(dto);
}
