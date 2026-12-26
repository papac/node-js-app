const Joi = require('@hapi/joi');

const Schema = Joi.object({
  name: Joi.string().required(),
  lastname: Joi.string().required(),
  email: Joi.string().email().required(),
  description: Joi.string().max(500).required()
});

const create = (req, res, next) => {
  const { error, value } = Schema.validate(req.body);

  if (error) {
    return res.status(422).json({
      message: 'Invalid user data',
      errors: error.details.map(detail => detail.message)
    });
  }

  // Keep only the validated (and type-coerced) fields
  req.body = value;
  return next();
};

module.exports = {
  create,
};
