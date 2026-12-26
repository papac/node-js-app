const express = require('express');
const router = express.Router();

// We load the controller here
const userController = require("../controllers/user.controller");
const validation = require("../validations/user.validation");
const asyncHandler = require("../middlewares/async-handler.middleware");
const apiKey = require("../middlewares/api-key.middleware");

// Show index (public)
router.get("/", userController.index);

// API routes: need the API key header (see API_KEY / API_KEY_HEADER)
router.post("/create", apiKey, validation.create, asyncHandler(userController.create));

router.get('/users', apiKey, asyncHandler(userController.showAll));
router.get('/users/:id', apiKey, asyncHandler(userController.show));
router.delete('/users/:id', apiKey, asyncHandler(userController.delete));

module.exports = router;
