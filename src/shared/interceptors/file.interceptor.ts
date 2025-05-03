import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

export function createGenericFilesInterceptor(destination: string) {
  return AnyFilesInterceptor({
    storage: diskStorage({
      destination: destination,
      filename: (req, file, callback) => {
        const fileName = `${Date.now()}-${file.originalname}`;
        callback(null, fileName);
      },
    }),
  });
}
