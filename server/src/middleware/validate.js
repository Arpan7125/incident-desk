import { AppError } from '../utils/AppError.js';

/**
 * Checks parts of the request against Zod schemas, for example
 * validate({ params: idParamsSchema, body: addNoteSchema }).
 *
 * The parsed values go on req.validated, because req.query is read-only in
 * Express 5. Controllers read from there and never from the raw request.
 */
export function validate(schemas) {
  return (req, res, next) => {
    const validated = {};
    const details = [];

    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        validated[part] = result.data;
      } else {
        details.push(
          ...result.error.issues.map((issue) => ({
            field: issue.path.join('.') || part,
            message: issue.message,
          })),
        );
      }
    }

    if (details.length > 0) {
      throw new AppError(400, 'Some fields are not valid', details);
    }

    req.validated = validated;
    next();
  };
}
