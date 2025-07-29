export function processUploadedFiles(dto: any, files: Express.Multer.File[]) {
  if (!files?.length) return;

  for (const file of files) {
    // Improved regex to properly extract all parts
    const matches = file.fieldname.match(/(\w+)(?:\[(\d+)\])?\[(\w+)\]/);
    if (!matches) {
      // Handle simple fields
      dto[file.fieldname] = `${file.destination.slice(1)}/${file.filename}`;
      continue;
    }

    const [_, fieldName, arrayIndex, propertyName] = matches;

    if (arrayIndex !== undefined) {
      // Handle nested array fields
      dto[fieldName] = dto[fieldName] || [];
      dto[fieldName][parseInt(arrayIndex)] =
        dto[fieldName][parseInt(arrayIndex)] || {};
      dto[fieldName][parseInt(arrayIndex)][propertyName] =
        `${file.destination.slice(1)}/${file.filename}`;
    } else {
      // Handle nested object fields
      dto[fieldName] = dto[fieldName] || {};
      dto[fieldName][propertyName] =
        `${file.destination.slice(1)}/${file.filename}`;
    }
  }

  // Flatten single-file arrays if needed
  const flattenArrays = (obj: any) => {
    Object.keys(obj).forEach((key) => {
      if (
        Array.isArray(obj[key]) &&
        obj[key].length === 1 &&
        !Array.isArray(obj[key][0])
      ) {
        obj[key] = obj[key][0];
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        flattenArrays(obj[key]);
      }
    });
  };
  flattenArrays(dto);
}
