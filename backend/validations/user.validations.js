import validator from "validator";

const verifyUser = async (data = {}) => {
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const password = typeof data.password === "string" ? data.password : "";

  if (!name || !email || !password.trim()) {
    return "All required fields must be provided and non-empty.";
  }

  if (!validator.isLength(name, { min: 2, max: 50 })) {
    return "Name must be between 2 and 50 characters.";
  }

  if (!validator.isEmail(email)) {
    return "Please enter a valid email address.";
  }

  if (!validator.isStrongPassword(password)) {
    return "Password must be at least 8 characters and include uppercase, lowercase, a number, and a symbol.";
  }

  return null;
};

export default verifyUser;