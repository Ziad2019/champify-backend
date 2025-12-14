import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function IsExisting(modelName: string, validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isExisting',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [modelName],
      options: validationOptions,
      validator: {
        async validate(value: any, args: ValidationArguments) {
          if (value === null || value === undefined) return true; // optional handled elsewhere
          const mongoose = require('mongoose');
          const requestedModel = String(args.constraints[0] || '');

          // try to find the registered model in various ways (case-insensitive, plural/singular)
          // collect registered models across all mongoose connections
          const registeredAll = new Map<string, any>();
          try {
            const modelNames = mongoose.modelNames ? mongoose.modelNames() : Object.keys(mongoose.models || {});
            for (const n of modelNames) registeredAll.set(n.toLowerCase(), mongoose.models[n]);
          } catch (e) {
            // ignore
          }
          // also check each connection (in case models registered on another connection)
          try {
            for (const conn of mongoose.connections || []) {
              if (conn && conn.models) {
                for (const [name, mdl] of Object.entries(conn.models)) {
                  registeredAll.set((name || '').toLowerCase(), mdl);
                }
              }
            }
          } catch (e) {
            // ignore
          }

          let foundModel: any = null;
          const target = requestedModel.toLowerCase();
          if (registeredAll.has(target)) foundModel = registeredAll.get(target);
          if (!foundModel) {
            // try plural/singular heuristics and contains
            for (const [nameLower, mdl] of registeredAll.entries()) {
              if (nameLower === `${target}s` || nameLower === target.replace(/s$/, '')) {
                foundModel = mdl;
                break;
              }
              if (nameLower.includes(target) || target.includes(nameLower)) {
                foundModel = mdl;
                break;
              }
            }
          }

          if (!foundModel) {
            // model not registered yet or name mismatch - warn and fail validation to be safe
            const registered = Array.from(registeredAll.keys());
            // eslint-disable-next-line no-console
            console.warn(`IsExisting: model '${requestedModel}' not found among registered mongoose models: ${registered.join(', ')}`);
            return false;
          }

          const Model = foundModel;

          const check = async (id: any) => {
            try {
              // reject obviously-bad types early
              if (!id || (typeof id !== 'string' && typeof id !== 'object' && typeof id !== 'number')) return false;
              const exists = await Model.exists({ _id: id });
              return !!exists;
            } catch (e) {
              return false;
            }
          };

          if (Array.isArray(value)) {
            for (const v of value) {
              const ok = await check(v);
              if (!ok) return false;
            }
            return true;
          }

          return await check(value);
        },
        defaultMessage(args: ValidationArguments) {
          const prop = args.property;
          return `${prop} not found`;
        },
      },
    });
  };
}
