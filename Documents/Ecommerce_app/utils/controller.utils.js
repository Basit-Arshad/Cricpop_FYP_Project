class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function asyncController(handler) {
  return async function controllerHandler(req, res) {
    try {
      await handler(req, res);
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ message: error.message });
      }

      if (error.code === 11000) {
        return res.status(409).json({
          message: "A record with this value already exists",
        });
      }

      if (error.name === "ValidationError") {
        const firstError = Object.values(error.errors)[0];
        return res.status(400).json({
          message: firstError?.message || "Invalid data",
        });
      }

      console.error("Controller error:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  };
}

module.exports = { HttpError, asyncController };
