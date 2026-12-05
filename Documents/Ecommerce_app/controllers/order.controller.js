const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");
const Payment = require("../models/payment.model");


const mongoose = require("mongoose");
const ORDER_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function getShippingAddress(value) {
  if (!value || typeof value !== "object") return null;
  const address = {
    fullName: typeof value.fullName === "string" ? value.fullName.trim() : "",
    phone: typeof value.phone === "string" ? value.phone.replace(/[\s()-]/g, "") : "",
    addressLine1: typeof value.addressLine1 === "string" ? value.addressLine1.trim() : "",
    city: typeof value.city === "string" ? value.city.trim() : "",
    province: typeof value.province === "string" ? value.province.trim() : "",
    country: typeof value.country === "string" && value.country.trim() ? value.country.trim() : "Pakistan",
  };

  if (!address.fullName || !address.addressLine1 || !address.city || !address.province) return null;
  if (address.fullName.length > 80 || address.addressLine1.length > 160 || address.city.length > 80 || address.province.length > 80 || address.country.length > 80) return null;
  if (!/^\+?[0-9]{10,15}$/.test(address.phone)) return null;
  return address;
}
async function handleCreateOrderFromCart(req, res) {
  try {
    const userId = req.user._id;

    const { paymentMethod } = req.body;
    const shippingAddress = getShippingAddress(req.body.shippingAddress);

    if (!shippingAddress) {
      return res.status(400).json({
        message: "Enter a complete shipping address and a valid phone number",
      });
    }

    if (paymentMethod && paymentMethod !== "cod") {
      return res.status(400).json({ message: "Only cash on delivery is currently available" });
    }

    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Cart is empty",
      });
    }

    const orderItems = [];
    let itemsPrice = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product || product.isActive === false) {
        return res.status(400).json({
          message: "One of the products in your cart is no longer available",
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for ${product.name}`,
        });
      }

      const variant = product.variants?.length
        ? product.variants.find(({ size, color }) =>
            size === item.size && color.toLowerCase() === (item.color || "").toLowerCase()
          )
        : null;

      if (product.variants?.length && (!variant || variant.stock < item.quantity)) {
        return res.status(400).json({
          message: `The selected size or color for ${product.name} is no longer available`,
        });
      }

      const subtotal = product.price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: item.quantity,
        subtotal,
        size: item.size,
        color: item.color,
        sku: item.sku || variant?.sku || product.sku,
      });

      itemsPrice += subtotal;
    }

    const shippingPrice = 0;
    const taxPrice = 0;
    const discountPrice = 0;

    const totalPrice = itemsPrice + shippingPrice + taxPrice - discountPrice;

    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || "cod",
      itemsPrice,
      shippingPrice,
      taxPrice,
      discountPrice,
      totalPrice,
    });

    for (const item of cart.items) {
      const product = item.product;
      if (product.variants?.length) {
        const variant = product.variants.find(({ size, color }) =>
          size === item.size && color.toLowerCase() === (item.color || "").toLowerCase()
        );
        variant.stock -= item.quantity;
      }
      product.stock -= item.quantity;
      await product.save();
    }

    cart.items = [];
    await cart.save();

    return res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
}

async function handleGetMyOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select("-__v");

    return res.status(200).json({
      message: "Orders fetched successfully",
      count: orders.length,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
}

async function handleGetAllOrders(req, res) {
  try {
    const orders = await Order.find()
      .populate("user", "name email phone role")
      .sort({ createdAt: -1 })
      .select("-__v");

    return res.status(200).json({
      message: "All orders fetched successfully",
      count: orders.length,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
}

async function handleUpdateOrderStatus(req, res) {
  try {
    const orderId = req.params.id;
    const { orderStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        message: "Invalid order status",
        allowedStatuses,
      });
    }

    const order = await Order.findById(orderId).select("-__v");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (!ORDER_TRANSITIONS[order.orderStatus].includes(orderStatus)) {
      return res.status(400).json({
        message: `An order cannot move from ${order.orderStatus} to ${orderStatus}`,
      });
    }

    order.orderStatus = orderStatus;
    if (orderStatus === "delivered") order.deliveredAt = new Date();
    await order.save();

    return res.status(200).json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
}
async function handlePayOrder(req, res) {
  try {
    if (process.env.PAYMENT_SIMULATION_ENABLED !== "true") {
      return res.status(503).json({
        message: "Online payments are not available yet. Please choose cash on delivery.",
      });
    }
    const orderId = req.params.id;
    const userId = req.user._id;

    const { provider } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    if (!provider) {
      return res.status(400).json({
        message: "Payment provider is required",
      });
    }

    const allowedProviders = ["stripe", "jazzcash"];

    if (!allowedProviders.includes(provider)) {
      return res.status(400).json({
        message: "Invalid payment provider",
        allowedProviders,
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not allowed to pay this order",
      });
    }

    if (order.orderStatus === "cancelled") {
      return res.status(400).json({
        message: "Cancelled order cannot be paid",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Order is already paid",
      });
    }

    const transactionId = `${provider.toUpperCase()}-${Date.now()}-${Math.floor(
      Math.random() * 100000
    )}`;

    const payment = await Payment.create({
      order: order._id,
      user: userId,
      provider,
      transactionId,
      amount: order.totalPrice,
      currency: "PKR",
      status: "success",
      paymentResponse: {
        simulation: true,
        message: `${provider} payment simulated successfully`,
      },
    });

    order.paymentMethod = provider;
    order.paymentStatus = "paid";
    order.paidAt = new Date();

    await order.save();

    return res.status(200).json({
      message: "Payment successful",
      payment,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
}
async function handleCancelOrder(req, res) {
  try {
    const orderId = req.params.id;
    const userId = req.user._id;
    const userRole = req.user.role;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const isOwner = order.user.toString() === userId.toString();
    const isAdmin = userRole === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not allowed to cancel this order",
      });
    }

    if (order.orderStatus === "cancelled") {
      return res.status(400).json({
        message: "Order is already cancelled",
      });
    }

    if (!ORDER_TRANSITIONS[order.orderStatus]?.includes("cancelled")) {
      return res.status(400).json({
        message: `An order in ${order.orderStatus} status cannot be cancelled`,
      });
    }

    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (!product) continue;
      if (product.variants?.length) {
        const variant = product.variants.find(({ size, color }) =>
          size === item.size && color.toLowerCase() === (item.color || "").toLowerCase()
        );
        if (variant) variant.stock += item.quantity;
      }
      product.stock += item.quantity;
      await product.save();
    }

    order.orderStatus = "cancelled";

    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }

    await order.save();

    return res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
}
module.exports = {
  handleCreateOrderFromCart,
  handleGetMyOrders,
  handleGetAllOrders,
  handleUpdateOrderStatus,
  handlePayOrder,
  handleCancelOrder,
};
