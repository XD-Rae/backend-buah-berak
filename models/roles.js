const mongoose = require("mongoose");
const collectionName = "role";

const schema = new mongoose.Schema({
  IDROLE: {
    type: String,
  },
  NAMA: {
    type: String,
  },
  CREATED_AT: {
    type: Date,
    default: () => new Date(),
  },
  UPDATED_AT: {
    type: Date,
    default: () => new Date(),
  },
});

module.exports = mongoose.model(collectionName, schema);
