import "./App.css";

import React, { useEffect, useState } from "react";
import { Grid, Paper } from "@mui/material";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";
import ProtectedRoute from "./components/ProtectedRoute";
import { clearAuthSession, getStoredUser } from "./lib/fetchModelData";

function AppContent() {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const handleUnauthorized = () => {
      setCurrentUser(null);
      navigate("/login-register", { replace: true });
    };
    window.addEventListener("auth-unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth-unauthorized", handleUnauthorized);
    };
  }, [navigate]);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setRefreshKey((k) => k + 1);
    navigate(`/users/${user._id}`, { replace: true });
  };

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
  };

  const bumpRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar
            currentUser={currentUser}
            onLogout={handleLogout}
            onPhotoUploaded={bumpRefresh}
          />
        </Grid>
        <div className="main-topbar-buffer" />
        <Grid item sm={3}>
          <Paper className="main-grid-item" elevation={2}>
            <UserList currentUser={currentUser} refreshKey={refreshKey} />
          </Paper>
        </Grid>
        <Grid item sm={9}>
          <Paper className="main-grid-item" elevation={2}>
            <Routes>
              <Route
                path="/login-register"
                element={
                  currentUser ? (
                    <Navigate to={`/users/${currentUser._id}`} replace />
                  ) : (
                    <LoginRegister onLoginSuccess={handleLoginSuccess} />
                  )
                }
              />
              <Route
                path="/users/:userId"
                element={
                  <ProtectedRoute user={currentUser}>
                    <UserDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/photos/:userId"
                element={
                  <ProtectedRoute user={currentUser}>
                    <UserPhotos
                      refreshKey={refreshKey}
                      onDataUpdated={bumpRefresh}
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/comments/:userId"
                element={
                  <ProtectedRoute user={currentUser}>
                    <UserComments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="*"
                element={
                  currentUser ? (
                    <Navigate to={`/users/${currentUser._id}`} replace />
                  ) : (
                    <Navigate to="/login-register" replace />
                  )
                }
              />
            </Routes>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
