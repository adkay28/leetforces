const Joi = require("joi");
const quesSchema = Joi.object({
  title: Joi.string().trim().required(),
  descrip: Joi.string().trim().required(),
  constraints: Joi.string().trim().required(),
  image_link: Joi.string().uri().allow(null).optional(),
  time_lim_ms: Joi.number().integer().positive().required(),
  space_lim_mb: Joi.number().integer().positive().required(),
  difficulty: Joi.string().trim().valid("Easy", "Medium", "Hard").required(),
});

module.exports = quesSchema;
