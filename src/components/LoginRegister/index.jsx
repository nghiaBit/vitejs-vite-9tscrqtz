import React, { useState } from "react";
import { postModel, setAuthSession } from "../../lib/fetchModelData";

const EMPTY_REG = {
  login_name: "",
  password: "",
  confirm_password: "",
  first_name: "",
  last_name: "",
  location: "",
  occupation: "",
  description: "",
};

const REG_FIELDS = [
  { name: "login_name", label: "Login Name *" },
  { name: "password", label: "Password *", type: "password" },
  { name: "confirm_password", label: "Confirm Password *", type: "password" },
  { name: "first_name", label: "First Name *" },
  { name: "last_name", label: "Last Name *" },
  { name: "location", label: "Location" },
  { name: "occupation", label: "Occupation" },
  { name: "description", label: "Description" },
];

function LoginRegister({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [creds, setCreds] = useState({ login_name: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginSuccess, setLoginSuccess] = useState("");
  const [reg, setReg] = useState(EMPTY_REG);
  const [regError, setRegError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginSuccess("");
    if (!creds.login_name.trim() || !creds.password) {
      setLoginError("Please enter login name and password.");
      return;
    }
    try {
      const res = await postModel("/admin/login", {
        login_name: creds.login_name.trim(),
        password: creds.password,
      });
      const userData = {
        _id: res.data._id,
        first_name: res.data.first_name,
        last_name: res.data.last_name,
        login_name: res.data.login_name,
      };
      setAuthSession(userData, res.data.token);
      onLogin(userData);
    } catch (err) {
      setLoginError(err.response ? err.response.data : "Login failed.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    if (!reg.login_name.trim() || !reg.password || !reg.first_name.trim() || !reg.last_name.trim()) {
      setRegError("Login name, password, first name and last name are required.");
      return;
    }
    if (reg.password !== reg.confirm_password) {
      setRegError("Passwords do not match.");
      return;
    }
    try {
      await postModel("/user", {
        login_name: reg.login_name,
        password: reg.password,
        first_name: reg.first_name,
        last_name: reg.last_name,
        location: reg.location,
        occupation: reg.occupation,
        description: reg.description,
      });
      setLoginSuccess("Registered " + reg.login_name.trim() + " successfully! Please log in.");
      setLoginError("");
      setCreds({ login_name: reg.login_name.trim(), password: "" });
      setReg(EMPTY_REG);
      setIsRegister(false);
    } catch (err) {
      setRegError(err.response ? err.response.data : "Registration failed.");
    }
  };

  return (
    <div className="auth-box">
      {!isRegister ? (
        <form className="card" onSubmit={handleLogin}>
          <h3>Login</h3>
          {loginError && <p className="error">{loginError}</p>}
          {loginSuccess && <p className="success">{loginSuccess}</p>}
          <input
            placeholder="Login Name"
            value={creds.login_name}
            onChange={(e) => setCreds({ ...creds, login_name: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            value={creds.password}
            onChange={(e) => setCreds({ ...creds, password: e.target.value })}
          />
          <button type="submit">Login</button>
          <p className="auth-switch">
            Don't have an account?{" "}
            <button
              type="button"
              className="btn-link"
              onClick={() => {
                setIsRegister(true);
                setLoginError("");
                setLoginSuccess("");
              }}
            >
              Register
            </button>
          </p>
        </form>
      ) : (
        <form className="card" onSubmit={handleRegister}>
          <h3>Register New User</h3>
          {regError && <p className="error">{regError}</p>}
          {REG_FIELDS.map((f) => (
            <input
              key={f.name}
              type={f.type || "text"}
              placeholder={f.label}
              value={reg[f.name]}
              onChange={(e) => setReg({ ...reg, [f.name]: e.target.value })}
            />
          ))}
          <button type="submit">Register Me</button>
          <p className="auth-switch">
            Already have an account?{" "}
            <button
              type="button"
              className="btn-link"
              onClick={() => {
                setIsRegister(false);
                setRegError("");
              }}
            >
              Back to Login
            </button>
          </p>
        </form>
      )}
    </div>
  );
}

export default LoginRegister;
