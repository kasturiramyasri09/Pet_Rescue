export const isAdmin = (req, res, next) => {
  console.log("IS ADMIN CHECK - req.user:", req.user);

  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required."
    });
  }

  next();
};

export default isAdmin;
