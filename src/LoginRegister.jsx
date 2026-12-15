import React, { useState } from "react";
import axios from "axios";

function LoginRegister({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);

  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSuccess, setLoginSuccess] = useState("");

  const [reg, setReg] = useState({
    login_name: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    location: "",
    occupation: "",
    description: "",
  });
  const [regError, setRegError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginSuccess("");
    if (!loginName.trim() || !password) {
      setLoginError("Please enter login name and password.");
      return;
    }
    try {
      const res = await axios.post("/admin/login", {
        login_name: loginName.trim(),
        password: password,
      });
      const userData = {
        _id: res.data._id,
        first_name: res.data.first_name,
        last_name: res.data.last_name,
        login_name: res.data.login_name,
      };
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(userData));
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
      await axios.post("/user", {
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
      setLoginName(reg.login_name.trim());
      setPassword("");
      setReg({
        login_name: "",
        password: "",
        confirm_password: "",
        first_name: "",
        last_name: "",
        location: "",
        occupation: "",
        description: "",
      });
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
            value={loginName}
            onChange={(e) => setLoginName(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          <input
            placeholder="Login Name *"
            value={reg.login_name}
            onChange={(e) => setReg({ ...reg, login_name: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password *"
            value={reg.password}
            onChange={(e) => setReg({ ...reg, password: e.target.value })}
          />
          <input
            type="password"
            placeholder="Confirm Password *"
            value={reg.confirm_password}
            onChange={(e) => setReg({ ...reg, confirm_password: e.target.value })}
          />
          <input
            placeholder="First Name *"
            value={reg.first_name}
            onChange={(e) => setReg({ ...reg, first_name: e.target.value })}
          />
          <input
            placeholder="Last Name *"
            value={reg.last_name}
            onChange={(e) => setReg({ ...reg, last_name: e.target.value })}
          />
          <input
            placeholder="Location"
            value={reg.location}
            onChange={(e) => setReg({ ...reg, location: e.target.value })}
          />
          <input
            placeholder="Occupation"
            value={reg.occupation}
            onChange={(e) => setReg({ ...reg, occupation: e.target.value })}
          />
          <input
            placeholder="Description"
            value={reg.description}
            onChange={(e) => setReg({ ...reg, description: e.target.value })}
          />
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
