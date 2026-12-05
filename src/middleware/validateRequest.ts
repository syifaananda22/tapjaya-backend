
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import type { ZodType } from "zod";
import { AppError } from "../utils/AppError";

type ValidationTarget =
  | "body"
  | "params"
  | "query";

export function validateRequest(
  schema: ZodType,
  target: ValidationTarget = "body"
) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const errors = result.error.issues.map(
        (issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })
      );

      next(
        new AppError(
          "Validasi input gagal.",
          400,
          errors
        )
      );

      return;
    }

    // Menyimpan hasil validasi.
    res.locals.validated ??= {};
    res.locals.validated[target] = result.data;

    // Body dapat langsung diperbarui.
    if (target === "body") {
      req.body = result.data;
    }

    next();
  };
}
