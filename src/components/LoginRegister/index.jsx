import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import "./styles.css";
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

const REGISTER_FIELDS = [
  { name: "login_name", label: "Login Name", required: true },
  { name: "password", label: "Password", type: "password", required: true, half: true },
  { name: "confirm_password", label: "Confirm Password", type: "password", required: true, half: true },
  { name: "first_name", label: "First Name", required: true, half: true },
  { name: "last_name", label: "Last Name", required: true, half: true },
  { name: "location", label: "Location", half: true },
  { name: "occupation", label: "Occupation", half: true },
  { name: "description", label: "Description", multiline: true, rows: 2 },
];

function LoginRegister({ onLoginSuccess }) {
  const [login, setLogin] = useState({ login_name: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [reg, setReg] = useState(EMPTY_REG);
  const [regStatus, setRegStatus] = useState({ error: "", success: "" });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!login.login_name.trim() || !login.password) {
      return setLoginError("Please enter login name and password.");
    }
    try {
      const res = await postModel("/admin/login", {
        login_name: login.login_name.trim(),
        password: login.password,
      });
      const { token, ...userData } = res.data;
      setAuthSession(userData, token);
      onLoginSuccess(userData);
    } catch (err) {
      setLoginError(err.message || "Login failed.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegStatus({ error: "", success: "" });
    if (!reg.login_name.trim() || !reg.password || !reg.first_name.trim() || !reg.last_name.trim()) {
      return setRegStatus({
        error: "Login name, password, first name and last name are required.",
        success: "",
      });
    }
    if (reg.password !== reg.confirm_password) {
      return setRegStatus({ error: "Passwords do not match.", success: "" });
    }
    try {
      const { confirm_password, ...payload } = reg;
      await postModel("/user", payload);
      setRegStatus({
        error: "",
        success: `Account "${reg.login_name.trim()}" registered successfully!`,
      });
      setReg(EMPTY_REG);
    } catch (err) {
      setRegStatus({ error: err.message || "Registration failed.", success: "" });
    }
  };

  const onRegChange = (e) => setReg({ ...reg, [e.target.name]: e.target.value });

  return (
    <Box className="auth-container">
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h5" className="auth-title">
                Login
              </Typography>
              <Divider className="auth-divider" />
              {loginError && (
                <Alert severity="error" className="auth-alert">
                  {loginError}
                </Alert>
              )}
              <Box component="form" onSubmit={handleLogin} noValidate>
                <TextField
                  label="Login Name"
                  fullWidth
                  required
                  margin="normal"
                  value={login.login_name}
                  onChange={(e) => setLogin({ ...login, login_name: e.target.value })}
                />
                <TextField
                  label="Password"
                  type="password"
                  fullWidth
                  required
                  margin="normal"
                  value={login.password}
                  onChange={(e) => setLogin({ ...login, password: e.target.value })}
                />
                <Button type="submit" variant="contained" fullWidth className="auth-submit-btn">
                  Login
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h5" className="auth-title">
                Register New User
              </Typography>
              <Divider className="auth-divider" />
              {regStatus.error && (
                <Alert severity="error" className="auth-alert">
                  {regStatus.error}
                </Alert>
              )}
              {regStatus.success && (
                <Alert severity="success" className="auth-alert">
                  {regStatus.success}
                </Alert>
              )}
              <Box component="form" onSubmit={handleRegister} noValidate>
                <Grid container spacing={1.5}>
                  {REGISTER_FIELDS.map(({ half, ...field }) => (
                    <Grid item xs={12} sm={half ? 6 : 12} key={field.name}>
                      <TextField
                        {...field}
                        fullWidth
                        margin="dense"
                        value={reg[field.name]}
                        onChange={onRegChange}
                      />
                    </Grid>
                  ))}
                </Grid>
                <Button
                  type="submit"
                  variant="contained"
                  color="secondary"
                  fullWidth
                  className="auth-submit-btn"
                >
                  Register Me
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default LoginRegister;
