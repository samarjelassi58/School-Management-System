const { ZodError } = require("zod");

exports.validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const zodErrors = error.issues || error.errors || [];
      return res.status(400).json({
        success: false,
        message: "Données de requête invalides",
        errors: zodErrors.map((e) => ({
          champ: e.path.join("."),
          message: e.message,
        })),
      });
    }
    return res.status(400).json({
      success: false,
      message: "Données de requête invalides",
    });
  }
};

exports.validateParams = (schema) => (req, res, next) => {
  try {
    schema.parse(req.params);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const zodErrors = error.issues || error.errors || [];
      return res.status(400).json({
        success: false,
        message: "Paramètres de requête invalides",
        errors: zodErrors.map((e) => ({
          champ: e.path.join("."),
          message: e.message,
        })),
      });
    }
    return res.status(400).json({
      success: false,
      message: "Paramètres de requête invalides",
    });
  }
};
