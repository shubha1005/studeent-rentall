const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  landlordEmail: String,
  tenantEmail: String,
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property" },
  filePath: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Contract", schema);
