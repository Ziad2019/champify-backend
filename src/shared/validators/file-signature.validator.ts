import { FileValidator } from '@nestjs/common/pipes/file/file-validator.interface';
import magicBytes from 'magic-bytes.js';
import * as fs from 'fs';

export class FileSignatureValidator extends FileValidator {
  constructor() {
    super({});
  }

  buildErrorMessage(): string {
    return "Validation failed, file type doesn't match file signature";
  }

  isValid(file: any): boolean {
    try {
      const fileBuffer = fs.readFileSync(file.path);
      const fileSignatures = magicBytes(fileBuffer).map((sig) => sig.mime);

      if (!fileSignatures.length) return false;

      const isMatch = fileSignatures.includes(file.mimetype); // Compare MIME types
      return isMatch;
    } catch (err: any) {
      console.log('FileSignatureValidator - isValid error:', err);
      return false;
    }
  }
}
