import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';

@Injectable()
export class GlobalTransformPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (!value || typeof value !== 'object') {
      return value;
    }

    return this.transformObject(value);
  }

  private transformObject(obj: any): any {
    if (Array.isArray(obj)) {
      return obj.map(item => this.transformObject(item));
    }

    if (obj === null || typeof obj !== 'object') {
      return this.convertToNumberIfPossible(obj);
    }

    const result = {};
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      
      if (val === null) {
        result[key] = null;
      } else if (typeof val === 'object') {
        result[key] = this.transformObject(val);
      } else {
        result[key] = this.convertToNumberIfPossible(val);
      }
    }
    
    return result;
  }

  private convertToNumberIfPossible(value: any): any {
    if (typeof value !== 'string') {
      return value;
    }

    // Don't convert empty strings
    if (value.trim() === '') {
      return value;
    }

    // Check if string is numeric (including decimals)
    if (/^-?\d+(\.\d+)?$/.test(value)) {
      return Number(value);
    }

    return value;
  }
}