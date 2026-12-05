const bcrypt = require("bcrypt");

const User = require("../models/user.model");
const UserSession = require("../models/userSession.model");
const { createUserSession } = require("../services/auth.service");
const { HttpError, asyncController } = require("../utils/controller.utils");
const {
  getRegistrationData,
  getLoginCredentials,
  getProfileUpdates,
  requireUserId,
  toPublicUser,
} = require("../utils/auth.utils");

const handleRegisterUser = asyncController(async (req, res) => {
  const { name, email, password, phone } = getRegistrationData(req.body);

  if (await User.exists({ email })) {
    throw new HttpError(409, "An account already exists with this email");
  }

  const user = await User.create({
    name,
    email,
    phone,
    password: await bcrypt.hash(password, 10),
  });

  return res.status(201).json({
    message: "User registered successfully",
    user: toPublicUser(user),
  });
});

const handleLoginUser = asyncController(async (req, res) => {
  const { email, password } = getLoginCredentials(req.body);
  const user = await User.findOne({ email });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new HttpError(403, "Your account is deactivated");
  }

  return res.status(200).json({
    message: "Login successful",
    token: await createUserSession(user),
    user: toPublicUser(user),
  });
});

const handleLogoutUser = asyncController(async (req, res) => {
  await UserSession.deleteOne({ _id: req.session._id, user: req.user._id });
  return res.status(200).json({ message: "Logout successful" });
});

function handleGetMe(req, res) {
  return res.status(200).json({
    message: "Current user fetched successfully",
    user: req.user,
  });
}

const handleGetAllUsers = asyncController(async (_req, res) => {
  const users = await User.find().select("-password -__v");
  return res.status(200).json({
    message: "Users fetched successfully",
    count: users.length,
    users,
  });
});

const handleGetUserById = asyncController(async (req, res) => {
  const user = await User.findById(requireUserId(req.params.id)).select(
    "-password -__v"
  );

  if (!user) throw new HttpError(404, "User not found");

  return res.status(200).json({
    message: "User fetched successfully",
    user,
  });
});

const handleUpdateUserById = asyncController(async (req, res) => {
  const userId = requireUserId(req.params.id);
  const isOwner = req.user._id.toString() === userId;

  if (!isOwner && req.user.role !== "admin") {
    throw new HttpError(403, "You are not allowed to update this user");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    getProfileUpdates(req.body),
    { new: true, runValidators: true }
  ).select("-password -__v");

  if (!user) throw new HttpError(404, "User not found");

  return res.status(200).json({
    message: "User updated successfully",
    user,
  });
});

async function changeUserStatus(req, res, isActive) {
  const user = await User.findById(requireUserId(req.params.id));
  if (!user) throw new HttpError(404, "User not found");

  if (user.isActive === isActive) {
    throw new HttpError(
      400,
      `User is already ${isActive ? "active" : "deactivated"}`
    );
  }

  user.isActive = isActive;
  await user.save();

  if (!isActive) await UserSession.deleteMany({ user: user._id });

  return res.status(200).json({
    message: `User ${isActive ? "activated" : "deactivated"} successfully`,
    user: toPublicUser(user),
  });
}

const handleActivateUserById = asyncController((req, res) =>
  changeUserStatus(req, res, true)
);

const handleSoftDeleteUserById = asyncController((req, res) =>
  changeUserStatus(req, res, false)
);

module.exports = {
  handleRegisterUser,
  handleGetAllUsers,
  handleGetUserById,
  handleUpdateUserById,
  handleSoftDeleteUserById,
  handleLoginUser,
  handleGetMe,
  handleActivateUserById,
  handleLogoutUser,
};
