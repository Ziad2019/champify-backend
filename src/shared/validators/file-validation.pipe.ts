import {
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileSignatureValidator } from './file-signature.validator';

export function createFileValidationPipe() {
  return new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
      new FileTypeValidator({ fileType: /png|jpeg/ }),
      new FileSignatureValidator(),
    ],
    fileIsRequired: false,
  });
}
