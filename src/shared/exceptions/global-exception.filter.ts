import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { I18nContext } from 'nestjs-i18n';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    // helper to flatten and preserve order
    const asArray = (v: any): string[] => {
      if (v === null || v === undefined) return [];
      if (Array.isArray(v)) return v.map(String).filter(Boolean);
      if (typeof v === 'string') return v ? [v] : [];
      if (typeof v === 'object') {
        if ((v as any).messages) return asArray((v as any).messages);
        if ((v as any).message) return asArray((v as any).message);
        return Object.values(v).flatMap((x) => asArray(x));
      }
      return [String(v)];
    };

    // determine status
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    if (exception instanceof HttpException) status = exception.getStatus();
    else if ((exception as any)?.name === 'ValidationError') status = HttpStatus.BAD_REQUEST;

    // get i18n context if available
    const i18n = (() => {
      try {
        return I18nContext.current(host);
      } catch (e) {
        return null;
      }
    })();

    // try to extract messages in order
    let messages: string[] = [];
    let isValidation = false; // when true, keep all validation messages (don't dedupe)

    // translate constraint helper (used by multiple branches)
    const translateConstraint = (c: unknown): string => {
      if (typeof c !== 'string') return String(c);
      const parts = c.split('|');
      const key = parts[0];
      let args = {} as any;
      if (parts[1]) {
        try {
          args = JSON.parse(parts[1]);
        } catch (e) {
          // ignore
        }
      }
      if (i18n) {
        try {
          const t = i18n.translate(key, { args });
          if (typeof t === 'string' && t && t !== key) return t;
        } catch (e) {}
        try {
          const t2 = i18n.translate(`validation.${key}`, { args });
          if (typeof t2 === 'string' && t2 && t2 !== `validation.${key}`) return t2;
        } catch (e) {}
      }
      const human = key.split('.').pop() || key;
      return human.replace(/([A-Z])/g, ' $1').replace(/[-_]/g, ' ');
    };

    // 1) I18nValidationException (from nestjs-i18n)
    if ((exception as any)?.constructor?.name === 'I18nValidationException') {
      const ex: any = exception as any;
      const translated: string[] = [];

      const requiredKeys = new Set(['isNotEmpty', 'isDefined']);
      const extractFromErr = (err: any): string[] => {
        const entries = err && err.constraints ? Object.entries(err.constraints) : [];
        if (!entries.length) return [];
        // if any required constraint present, return only that one for this field
        const required = entries.find(([k]) => requiredKeys.has(k));
        if (required) return [translateConstraint(required[1])];
        // otherwise return all constraint messages (translated)
        return entries.map(([, v]) => translateConstraint(v));
      };

      for (const err of ex.errors ?? []) {
        translated.push(...extractFromErr(err));
      }

      messages = translated.filter(Boolean);
      isValidation = true;
    }

    // 2) HttpException (standard)
    else if (exception instanceof HttpException) {
      const resp = exception.getResponse();

      // If response.message is an array of ValidationError objects (class-validator), extract all constraints
      if (resp && typeof resp === 'object' && Array.isArray((resp as any).message)) {
        const arr = (resp as any).message;
        // detect validation error objects by presence of 'constraints'
        if (arr.length > 0 && arr.some((it: any) => it && it.constraints)) {
          const requiredKeys = new Set(['isNotEmpty', 'isDefined']);
          const extractFromErr = (it: any): string[] => {
            const entries = it && it.constraints ? Object.entries(it.constraints) : [];
            if (!entries.length) return [];
            const required = entries.find(([k]) => requiredKeys.has(k));
            if (required) return [translateConstraint(required[1])];
            return entries.map(([, v]) => translateConstraint(v));
          };

          const all: string[] = [];
          for (const it of arr) {
            all.push(...extractFromErr(it));
          }
          messages = all.filter(Boolean);
          isValidation = true;
        } else {
          messages = asArray(resp);
        }
      } else {
        messages = asArray(resp);
      }
    }

    // 3) Mongoose ValidationError
    else if ((exception as any)?.name === 'ValidationError' && (exception as any).errors) {
      const exAny: any = exception as any;
      const msgs: string[] = [];
      for (const key of Object.keys(exAny.errors)) {
        try {
          const err = exAny.errors[key];
          const raw = (err && (err.message || err.reason)) || String(err);
          let translated = raw;
          if (i18n) {
            try {
              const t = i18n.translate(raw);
              if (typeof t === 'string' && t && t !== raw) translated = t;
            } catch (e) {}
            const candidates = [`validation.${key}.required`, `${key}.required`, `validation.${key}`];
            for (const c of candidates) {
              try {
                const t2 = i18n.translate(c);
                if (typeof t2 === 'string' && t2 && t2 !== c) {
                  translated = t2;
                  break;
                }
              } catch (e) {}
            }
          }
          msgs.push(translated);
        } catch (e) {
          msgs.push(String(e));
        }
      }
      messages = msgs.filter(Boolean);
    }

    // 4) Generic Error or unknown shapes
    else if (exception instanceof Error) {
      const exAny: any = exception as any;
      if (exAny.response) messages = asArray(exAny.response);
      else messages = asArray(exAny.message || exAny);
    }

    // fallback
    if (!messages || messages.length === 0) messages = ['Internal server error'];

    // keep order; dedupe only when NOT validation (we want all validation errors)
    const deduped: string[] = [];
    if (isValidation) {
      for (const m of messages) deduped.push(String(m));
    } else {
      for (const m of messages) {
        const s = String(m);
        if (!deduped.includes(s)) deduped.push(s);
      }
    }

    // Log messages in order (one-per-line) so order is clear
    this.logger.error(`❌ ${req.method} ${req.url} → ${status}\n${deduped.map((m, i) => `${i + 1}. ${m}`).join('\n')}`);

    res.status(status).json({
      statusCode: status,
      message: deduped,
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}
