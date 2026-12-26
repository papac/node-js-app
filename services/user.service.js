const User = require('../models/user.model');

/**
 * Create the new users
 *
 * @param {Object} data
 * @returns {*}
 */
const create = async (data) => {
  try {
    let user = new User(data);
    return await user.save();
  } catch (e) {
    throw {
      message: e.message,
      code: 500
    }
  }
};

/**
 * Delete user
 *
 * @param {Number} id
 * @returns {*}
 */
const remove = async (id) => {
  try {
    return await User.deleteOne({
      _id: id
    });
  } catch (e) {
    throw {
      message: e.message,
      code: 500
    };
  }
};

/**
 * Get user by filter
 * 
 * @param {Object} condition
 * @param {Object} projection
 * @returns {Object}
 * @throws Error
 */
const find = async (condition, projection = {}) => {
  try {
    if (!__helper.isObject(condition)) {
      throw new Error('userService.find: condition must be object');
    }
    // Copy: never mutate the caller's projection
    return await User.find(condition, Object.assign({}, projection, { __v: 0 }));
  } catch (e) {
    throw e;
  }
};

/**
 * Get one user by filter
 * 
 * @param {Object} condition
 * @param {Object} projection
 * @returns {Object}
 */
const findOne = async (condition, projection = {}) => {
  try {
    if (!__helper.isObject(condition)) {
      throw new Error('userService.findOne: condition must be object');
    }
    return await User.findOne(condition, Object.assign({}, projection, { __v: 0 }));
  } catch (e) {
    throw e;
  }
};

/**
 * Get all user
 * 
 * @param {Object} projection
 * @returns {Array<Object>}
 */
const all = async (projection = {}) => {
  // fullName is a schema virtual: a property set on the document here was
  // dropped by toJSON and never reached the response
  return User.find({}, Object.assign({}, projection, { __v: 0 }));
};

module.exports = {
  create,
  remove,
  all,
  find,
  findOne
};
