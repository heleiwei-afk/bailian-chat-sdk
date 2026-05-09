/* eslint-disable max-params */

export class BailianError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BailianError';
  }
}

export interface ErrorRes {
  code: string;
  message: string;
  request_id?: string;
}

export class APIError extends BailianError {
  readonly status: number | undefined;
  readonly code: string | null | undefined;
  readonly msg: string | null | undefined;
  readonly request_id: string | null | undefined;
  readonly rawError: unknown;

  constructor(
    status: number | undefined,
    error: ErrorRes | undefined,
    message: string | undefined,
  ) {
    super(APIError.makeMessage(status, error, message));
    this.name = 'APIError';
    this.status = status;
    this.code = error?.code;
    this.msg = error?.message;
    this.request_id = error?.request_id;
    this.rawError = error;
  }

  private static makeMessage(
    status: number | undefined,
    errorBody: ErrorRes | undefined,
    message: string | undefined,
  ): string {
    if (!errorBody && message) return message;
    if (errorBody) {
      const parts: string[] = [];
      if (errorBody.code) parts.push(`code: ${errorBody.code}`);
      if (errorBody.message) parts.push(`msg: ${errorBody.message}`);
      if (errorBody.request_id) parts.push(`request_id: ${errorBody.request_id}`);
      return parts.join(', ');
    }
    if (status) return `http status code: ${status} (no body)`;
    return '(no status code or body)';
  }

  static generate(
    status: number | undefined,
    errorResponse: ErrorRes | undefined,
    message: string | undefined,
  ): APIError {
    if (!status) {
      return new APIConnectionError({ message: message || 'Connection error.' });
    }
    if (status === 400) return new BadRequestError(status, errorResponse, message);
    if (status === 401) return new AuthenticationError(status, errorResponse, message);
    if (status === 403) return new PermissionDeniedError(status, errorResponse, message);
    if (status === 404) return new NotFoundError(status, errorResponse, message);
    if (status === 408) return new TimeoutError(status, errorResponse, message);
    if (status === 429) return new RateLimitError(status, errorResponse, message);
    if (status === 502 || status === 503 || status === 504) {
      return new GatewayError(status, errorResponse, message);
    }
    if (status >= 500) return new InternalServerError(status, errorResponse, message);
    return new APIError(status, errorResponse, message);
  }
}

export class APIConnectionError extends APIError {
  override readonly status: undefined = undefined;
  constructor({ message }: { message?: string }) {
    super(undefined, undefined, message || 'Connection error.');
    this.name = 'APIConnectionError';
  }
}

export class APIUserAbortError extends APIError {
  override readonly status: undefined = undefined;
  constructor(message?: string) {
    super(undefined, undefined, message || 'Request was aborted.');
    this.name = 'APIUserAbortError';
  }
}

export class BadRequestError extends APIError {
  override readonly name = 'BadRequestError';
}

export class AuthenticationError extends APIError {
  override readonly name = 'AuthenticationError';
}

export class PermissionDeniedError extends APIError {
  override readonly name = 'PermissionDeniedError';
}

export class NotFoundError extends APIError {
  override readonly name = 'NotFoundError';
}

export class TimeoutError extends APIError {
  override readonly name = 'TimeoutError';
}

export class RateLimitError extends APIError {
  override readonly name = 'RateLimitError';
}

export class InternalServerError extends APIError {
  override readonly name = 'InternalServerError';
}

export class GatewayError extends APIError {
  override readonly name = 'GatewayError';
}

export class JSONParseError extends Error {
  readonly cause?: unknown;
  constructor({ message, cause }: { message: string; cause?: unknown }) {
    super(message);
    this.name = 'JSONParseError';
    this.cause = cause;
  }
}

export const castToError = (err: unknown): Error => {
  if (err instanceof Error) return err;
  return new Error(String(err));
};
