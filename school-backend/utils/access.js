const sameId = (left, right) =>
  left !== undefined &&
  left !== null &&
  right !== undefined &&
  right !== null &&
  left.toString() === right.toString();

const canAccessParent = (user, parentId) =>
  user?.role === "admin" ||
  (user?.role === "parent" && sameId(user.id, parentId));

const canAccessStudent = (user, student) =>
  user?.role === "admin" ||
  (user?.role === "eleve" && sameId(user.id, student?._id)) ||
  (user?.role === "parent" && sameId(user.id, student?.parent));

module.exports = { canAccessParent, canAccessStudent };
