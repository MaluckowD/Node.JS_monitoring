export class ApiError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }

  static notFound(message = "Not Found") {
    return new ApiError(message, 404);
  }

  static badRequest(message = "Bad request") {
    return new ApiError(message, 400);
  }

  static internal(message = "Internal Server Error") {
    return new ApiError(message, 500);
  }
}
