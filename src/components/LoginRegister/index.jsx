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

function LoginRegister({ onLoginSuccess }) {
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [regLoginName, setRegLoginName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regLocation, setRegLocation] = useState("");
  const [regDescription, setRegDescription] = useState("");
  const [regOccupation, setRegOccupation] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!loginName.trim()) {
      setLoginError("Please enter your login name.");
      return;
    }
    if (!loginPassword) {
      setLoginError("Please enter your password.");
      return;
    }

    setLoginLoading(true);
    try {
      const res = await postModel("/admin/login", {
        login_name: loginName.trim(),
        password: loginPassword,
      });
      const { token, ...userData } = res.data;
      setAuthSession(userData, token);
      onLoginSuccess(userData);
    } catch (err) {
      setLoginError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (!regLoginName.trim()) {
      setRegError("Login name is required.");
      return;
    }
    if (!regPassword) {
      setRegError("Password is required.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match.");
      return;
    }
    if (!regFirstName.trim()) {
      setRegError("First name is required.");
      return;
    }
    if (!regLastName.trim()) {
      setRegError("Last name is required.");
      return;
    }

    setRegLoading(true);
    try {
      await postModel("/user", {
        login_name: regLoginName.trim(),
        password: regPassword,
        first_name: regFirstName.trim(),
        last_name: regLastName.trim(),
        location: regLocation.trim(),
        description: regDescription.trim(),
        occupation: regOccupation.trim(),
      });
      setRegSuccess(`Account "${regLoginName.trim()}" registered successfully! You can now log in.`);
      setRegLoginName("");
      setRegPassword("");
      setRegConfirmPassword("");
      setRegFirstName("");
      setRegLastName("");
      setRegLocation("");
      setRegDescription("");
      setRegOccupation("");
    } catch (err) {
      setRegError(err.message || "Registration failed.");
    } finally {
      setRegLoading(false);
    }
  };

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

              <Box component="form" onSubmit={handleLoginSubmit} noValidate>
                <TextField
                  label="Login Name"
                  fullWidth
                  required
                  margin="normal"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                />
                <TextField
                  label="Password"
                  type="password"
                  fullWidth
                  required
                  margin="normal"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={loginLoading}
                  className="auth-submit-btn"
                >
                  {loginLoading ? "Logging in..." : "Login"}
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

              {regError && (
                <Alert severity="error" className="auth-alert">
                  {regError}
                </Alert>
              )}
              {regSuccess && (
                <Alert severity="success" className="auth-alert">
                  {regSuccess}
                </Alert>
              )}

              <Box component="form" onSubmit={handleRegisterSubmit} noValidate>
                <TextField
                  label="Login Name"
                  fullWidth
                  required
                  margin="dense"
                  value={regLoginName}
                  onChange={(e) => setRegLoginName(e.target.value)}
                />
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Password"
                      type="password"
                      fullWidth
                      required
                      margin="dense"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Confirm Password"
                      type="password"
                      fullWidth
                      required
                      margin="dense"
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="First Name"
                      fullWidth
                      required
                      margin="dense"
                      value={regFirstName}
                      onChange={(e) => setRegFirstName(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Last Name"
                      fullWidth
                      required
                      margin="dense"
                      value={regLastName}
                      onChange={(e) => setRegLastName(e.target.value)}
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Location"
                      fullWidth
                      margin="dense"
                      value={regLocation}
                      onChange={(e) => setRegLocation(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Occupation"
                      fullWidth
                      margin="dense"
                      value={regOccupation}
                      onChange={(e) => setRegOccupation(e.target.value)}
                    />
                  </Grid>
                </Grid>
                <TextField
                  label="Description"
                  fullWidth
                  multiline
                  rows={2}
                  margin="dense"
                  value={regDescription}
                  onChange={(e) => setRegDescription(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="secondary"
                  fullWidth
                  disabled={regLoading}
                  className="auth-submit-btn"
                >
                  {regLoading ? "Registering..." : "Register Me"}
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
