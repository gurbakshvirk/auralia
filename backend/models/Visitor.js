const mongoose = require("mongoose");

const visitorSchema = new mongoose.Schema({

  ip: { 
    type: String, 
    required: true 
  },

  date: { 
    type: String, 
    required: true 
  },

  country: { type: String, default: "Unknown" },
  region: { type: String, default: "Unknown" },
  city: { type: String, default: "Unknown" },
  isp: { type: String, default: "Unknown" },

  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

visitorSchema.index({ date: 1 });
visitorSchema.index({ ip: 1 });
visitorSchema.index({ date: 1, ip: 1 }, { unique: false });

module.exports = mongoose.model("Visitor", visitorSchema);
