import { ValidationError } from '../errors/index.js';

const TARGETS = {
  body: 'validatedBody',
  query: 'validatedQuery',
  params: 'validatedParams',
};

export function toFieldErrors(issues, source) {
  return issues.flatMap((issue) => {
    if (issue.code === 'unrecognized_keys') {
      return issue.keys.map((key) => ({ field: key, message: 'Невідоме поле' }));
    }
    return [{ field: issue.path.join('.') || source, message: issue.message }];
  });
}

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(new ValidationError(toFieldErrors(result.error.issues, source)));
    }
    req[TARGETS[source]] = result.data;
    next();
  };
}
