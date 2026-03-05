const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
  
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    customerName: {
      type: String,
      required: true,
    },

    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },

    invoice: {
      invoiceNumber: String,
      invoiceDate: Date,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        price: {
          type: Number,
          required: true, 
        },
        total: {
          type: Number,
          required: true, 
        },
      },
    ],

    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
    },

   
    pricing: {
      subtotal: { type: Number, required: true },
      tax: { type: Number, default: 0 },
      shipping: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      grandTotal: { type: Number, required: true },
    },

   
    payment: {
      method: {
        type: String,
        enum: ["COD", "Online"],
        default: "COD",
      },
      status: {
        type: String,
        enum: ["Pending", "Paid", "Failed"],
        default: "Pending",
      },
      details: {
        type: Object,
        default: {},
      },
    },

    
    status: {
  type: String,
  enum: ["Pending", "Confirmed", "Cancelled", "Returned", "Completed"],
  default: "Pending",
},

    deliveryStatus: {
      type: String,
      enum: [
        "Placed",
        "Processing",
        "Packed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Placed",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
