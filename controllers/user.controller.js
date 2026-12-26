const mongoose = require('mongoose');
const BaseController = require("./base.controller");
const UserService = require('../services/user.service');

// A malformed id makes mongoose throw a CastError: answer 404 instead
const notFound = (res) => res.status(404).json({ message: 'User not found' });
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

class UserController extends BaseController {
  /**
   * Show the get started message
   *
   * @param  {Object} req
   * @param  {Object} res
   * @return {*}
   */
  index(req, res) {
    return res.render("app");
  }

  /**
   * Get one user
   *
   * @param {Object} req
   * @param {Object} res
   * @return {*}
   */
  async show(req, res) {
    const { id } = req.params;
    if (!isValidId(id)) {
      return notFound(res);
    }

    const user = await UserService.findOne({ _id: id });
    if (!user) {
      return notFound(res);
    }

    return res.send(user);
  }

  /**
   * Show all user
   *
   * @param {Object} req
   * @param {Object} res
   * @return {*}
   */
  async showAll(req, res) {
    const users = await UserService.all();
    return res.send(users);
  }

  /**
   * Create the new user
   *
   * @param {Object} req
   * @param {Object} res
   * @return {*}
   */
  async create(req, res) {
    const user = await UserService.create(req.body);
    return res.status(201).send({
      message: "User created",
      user: user
    });
  }

  /**
   * Delete one user
   *
   * @param {Object} req
   * @param {Object} res
   * @return {*}
   */
  async delete(req, res) {
    const { id } = req.params;
    if (!isValidId(id)) {
      return notFound(res);
    }

    // Never Model.remove(id): a bare id becomes an empty filter
    // and deletes every user
    const result = await UserService.remove(id);
    if (!result || result.deletedCount === 0) {
      return notFound(res);
    }

    return res.send({
      message: 'User deleted'
    });
  }
}

module.exports = new UserController();
