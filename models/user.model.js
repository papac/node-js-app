const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const User = new Schema({
  name: {
    type: String,
  },
  lastname: {
    type: String,
  },
  email: {
    type: String,
  },
  description: {
    type: String,
  },
}, {
  // createdAt on insert, updatedAt on every save (a default only set it once)
  timestamps: true,
  toJSON: { virtuals: true, versionKey: false },
  toObject: { virtuals: true, versionKey: false }
});

// Computed, never stored; serialised thanks to toJSON.virtuals
User.virtual('fullName').get(function () {
  return [this.name, this.lastname].filter(Boolean).join(' ');
});

// mongoose.model() throws OverwriteModelError if called twice for one name
module.exports = mongoose.models.User || mongoose.model('User', User, 'users');
