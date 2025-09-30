export function processUploadedFiles(dto: any, files: Express.Multer.File[]) {
  console.log('=== STARTING FILE PROCESSING ===');
  console.log('Files array length:', files?.length || 0);

  if (!files?.length) {
    console.log('❌ No files to process! Files array is empty.');
    // Still try to clean up any [object File] references that shouldn't be there
    cleanupObjectFileReferences(dto);
    return;
  }

  console.log(
    '✅ Processing files:',
    files.map((f) => ({ fieldname: f.fieldname, filename: f.filename })),
  );

  // Create a map of files by their field names for easier lookup
  const fileMap = new Map();
  files.forEach((file) => {
    const filePath = `${file.destination.slice(1)}/${file.filename}`;
    fileMap.set(file.fieldname, filePath);
  });

  console.log('File map:', Object.fromEntries(fileMap));

  // Process each file and try to place it in the correct location
  for (const file of files) {
    const filePath = `${file.destination.slice(1)}/${file.filename}`;

    console.log(`Processing file with fieldname: ${file.fieldname}`);

    // Handle various field name patterns
    if (file.fieldname.includes('[') && file.fieldname.includes(']')) {
      // Parse complex field names like generalInfo[photo], sponsors[0][logo], etc.
      processComplexFieldName(dto, file.fieldname, filePath);
    } else {
      // Handle simple field names
      processSimpleFieldName(dto, file.fieldname, filePath);
    }
  }

  // After processing files, scan through the DTO and replace any [object File] strings
  replaceObjectFileReferences(dto, fileMap);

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

  console.log(
    'Final DTO after processing files:',
    JSON.stringify(dto, null, 2),
  );
}

function processComplexFieldName(
  dto: any,
  fieldname: string,
  filePath: string,
) {
  // Handle patterns like:
  // generalInfo[photo]
  // sponsors[0][logo]
  // titlesHistory[1][logo]

  const nestedMatches = fieldname.match(/(\w+)\[(\w+)\]/);
  const arrayNestedMatches = fieldname.match(/(\w+)\[(\d+)\]\[(\w+)\]/);

  if (arrayNestedMatches) {
    const [_, parentField, arrayIndex, childField] = arrayNestedMatches;
    console.log(
      `Array nested field: ${parentField}[${arrayIndex}].${childField}`,
    );

    ensureArray(dto, parentField);
    ensureObject(dto[parentField], parseInt(arrayIndex));
    dto[parentField][parseInt(arrayIndex)][childField] = filePath;
  } else if (nestedMatches) {
    const [_, parentField, childField] = nestedMatches;
    console.log(`Nested field: ${parentField}.${childField}`);

    ensureObject(dto, parentField);
    dto[parentField][childField] = filePath;
  }
}

function processSimpleFieldName(dto: any, fieldname: string, filePath: string) {
  console.log(`Simple field: ${fieldname}`);
  dto[fieldname] = filePath;
}

function ensureObject(parent: any, key: string | number) {
  if (typeof parent[key] === 'string') {
    try {
      parent[key] = JSON.parse(parent[key]);
    } catch (e: any) {
      console.log('ensureObject - parse error:', e);
      parent[key] = {};
    }
  } else if (!parent[key] || typeof parent[key] !== 'object') {
    parent[key] = {};
  }
}

function ensureArray(parent: any, key: string) {
  if (typeof parent[key] === 'string') {
    try {
      parent[key] = JSON.parse(parent[key]);
    } catch (e: any) {
      console.log('ensureArray - parse error:', e);
      parent[key] = [];
    }
  } else if (!Array.isArray(parent[key])) {
    parent[key] = [];
  }
}

function replaceObjectFileReferences(obj: any, fileMap: Map<string, string>) {
  // Recursively scan through the object and replace [object File] with actual file paths
  // We'll match based on context and common patterns
  function scanObject(current: any, path: string = '') {
    if (Array.isArray(current)) {
      current.forEach((item, index) => {
        scanObject(item, `${path}[${index}]`);
      });
    } else if (current && typeof current === 'object') {
      Object.keys(current).forEach((key) => {
        const currentPath = path ? `${path}.${key}` : key;

        if (current[key] === '[object File]') {
          console.log(`🎯 Found [object File] at ${currentPath}`);

          // Try to find a matching file based on the path
          const matchingFile = findMatchingFile(currentPath, fileMap);
          if (matchingFile) {
            console.log(`✅ Replacing ${currentPath} with ${matchingFile}`);
            current[key] = matchingFile;
          } else {
            console.log(`❌ No file found for ${currentPath}, setting to null`);
            current[key] = null;
          }
        } else {
          scanObject(current[key], currentPath);
        }
      });
    }
  }

  scanObject(obj);
}

function findMatchingFile(
  objectPath: string,
  fileMap: Map<string, string>,
): string | null {
  console.log(`Trying to find file for path: ${objectPath}`);

  // Convert object path to possible field names
  // e.g., generalInfo.photo -> generalInfo[photo]
  // e.g., sponsors[0].logo -> sponsors[0][logo]

  const possibleFieldNames = [];

  // Handle dot notation to bracket notation
  if (objectPath.includes('.')) {
    const parts = objectPath.split('.');
    if (parts.length === 2) {
      possibleFieldNames.push(`${parts[0]}[${parts[1]}]`);
    }
  }

  // Handle array paths like sponsors[0].logo -> sponsors[0][logo]
  if (objectPath.includes('[') && objectPath.includes('.')) {
    possibleFieldNames.push(
      objectPath.replace(/\./g, '][').replace(/]\[/g, ']['),
    );
  }

  // Just the property name (last part)
  const propertyName =
    objectPath.split('.').pop() ||
    objectPath.split('[').pop()?.replace(']', '');
  if (propertyName) {
    possibleFieldNames.push(propertyName);
  }

  console.log(`Possible field names: ${possibleFieldNames.join(', ')}`);

  // Try exact matches first
  for (const fieldName of possibleFieldNames) {
    if (fileMap.has(fieldName)) {
      console.log(`Found exact match: ${fieldName}`);
      return fileMap.get(fieldName);
    }
  }

  // Try partial matches based on content type
  const contentType = objectPath.includes('photo')
    ? 'photo'
    : objectPath.includes('logo')
      ? 'logo'
      : null;

  if (contentType) {
    for (const [fieldName, filePath] of fileMap.entries()) {
      if (fieldName.includes(contentType)) {
        console.log(
          `Found content-based match: ${fieldName} for ${contentType}`,
        );
        return filePath;
      }
    }
  }

  // Try aggressive matching - if there's only one file and we need a file, use it
  if (fileMap.size === 1) {
    const [singleFile] = fileMap.values();
    console.log(`Using single available file: ${singleFile} for ${objectPath}`);
    return singleFile;
  }

  // Try matching based on array index if present
  const arrayMatch = objectPath.match(/\[(\d+)\]/);
  if (arrayMatch) {
    const index = parseInt(arrayMatch[1]);
    const filesArray = Array.from(fileMap.values());
    if (filesArray[index]) {
      console.log(
        `Using file at index ${index}: ${filesArray[index]} for ${objectPath}`,
      );
      return filesArray[index];
    }
  }

  console.log(`No match found for ${objectPath}`);
  return null;
}

function cleanupObjectFileReferences(obj: any) {
  console.log('🧹 Cleaning up any [object File] references...');

  function scanAndClean(current: any, path: string = '') {
    if (Array.isArray(current)) {
      current.forEach((item, index) => {
        scanAndClean(item, `${path}[${index}]`);
      });
    } else if (current && typeof current === 'object') {
      Object.keys(current).forEach((key) => {
        const currentPath = path ? `${path}.${key}` : key;

        if (current[key] === '[object File]') {
          console.log(
            `🚫 Found orphaned [object File] at ${currentPath}, removing it`,
          );
          current[key] = null; // or empty string, depending on your preference
        } else {
          scanAndClean(current[key], currentPath);
        }
      });
    }
  }

  scanAndClean(obj);
}
