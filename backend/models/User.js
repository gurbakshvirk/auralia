const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    phone: {
      type: String,
      required: true,
    },

    password: {
  type: String,
  required: false,
  default: null,
},

isGoogleUser: {
  type: Boolean,
  default: false,
},


    resetPasswordToken: String,
resetPasswordExpire: Date,


    role: {
      type: String,
      enum: ["superadmin", "admin", "manager", "user"],
      default: "user",
    },
    addressInfo: {
  fullName: String,
  phone: String,
  pincode: String,
  city: String,
  state: String,
  address: String,
},

  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

