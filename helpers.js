// node-uuid is deprecated; Node >= 14.17 ships randomUUID
const { randomUUID } = require('crypto');

/**
 * Check if the parsed
 * element is object
 *
 * @param {*} element
 */
const isObject = (element) => {
  // typeof null === 'object'
  return element !== null && typeof element === 'object';
};

/**
 * Check if the parsed
 * element is string
 *
 * @param {*} element
 */
const isString = (element) => {
  return typeof element === 'string';
};

/**
 * Check if the parsed
 * element is function
 *
 * @param {*} element
 */
const isFunction = (element) => {
  return typeof element === 'function';
};

/**
 * Check if the parsed
 * element is array
 *
 * @param {*} element
 */
const isArray = (element) => {
  return element instanceof Array;
};

/**
 * Check if the parsed
 * element is undefined
 *
 * @param {*} element
 */
const isUndefined = (element) => {
  return typeof element === 'undefined';
};

/**
 * Check if the parsed
 * element is uuid format
 *
 * @param {*} uuid
 */
const isUuid = (uuid) => {
  if (!isString(uuid)) {
    return false;
  }

  // Anchored: an unanchored pattern accepted any string containing a uuid
  return /^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}$/.test(uuid);
};

/**
 * Generate uuid
 *
 * @return {String}
 */
const uuid = () => {
  return randomUUID();
};

module.exports = {
  // Put here you application helper
  isArray,
  isString,
  isObject,
  isFunction,
  isUndefined,
  isUuid,
  uuid
};
