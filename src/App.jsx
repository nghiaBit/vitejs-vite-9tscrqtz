import "./App.css";
import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import TopBar from "./components/TopBar";
import UserList from "./components/UserList";
import UserDetail from "./components/UserDetail";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";
import ProtectedRoute from "./components/ProtectedRoute";
import { clearAuthSession, getStoredUser } from "./lib/fetchModelData";

function AppLayout() {
  const [user, setUser] = useState(getStoredUser);
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const onUnauth = () => {
      setUser(null);
      navigate("/login-register", { replace: true });
    };
    window.addEventListener("auth-unauthorized", onUnauth);
    return () => window.removeEventListener("auth-unauthorized", onUnauth);
  }, [navigate]);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setRefreshKey((k) => k + 1);
    navigate(`/users/${loggedInUser._id}`, { replace: true });
  };

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    navigate("/login-register", { replace: true });
  };

  const bumpRefresh = () => setRefreshKey((k) => k + 1);

  return (
    <div>
      <TopBar user={user} onLogout={handleLogout} onPhotoUploaded={bumpRefresh} />
      <div className="layout">
        <aside className="sidebar">
          <UserList user={user} refreshKey={refreshKey} />
        </aside>
        <main className="content">
          <Routes>
            <Route
              path="/login-register"
              element={user ? <Navigate to={`/users/${user._id}`} replace /> : <LoginRegister onLogin={handleLogin} />}
            />
            <Route path="/users/:userId" element={<ProtectedRoute user={user}><UserDetail /></ProtectedRoute>} />
            <Route
              path="/photos/:userId"
              element={<ProtectedRoute user={user}><UserPhotos refreshKey={refreshKey} onDataUpdated={bumpRefresh} /></ProtectedRoute>}
            />
            <Route path="/comments/:userId" element={<ProtectedRoute user={user}><UserComments /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to={user ? `/users/${user._id}` : "/login-register"} replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
