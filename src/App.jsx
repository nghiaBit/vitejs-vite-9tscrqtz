import "./App.css";
import React, { useState } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import TopBar from "./TopBar";
import UserList from "./UserList";
import UserDetail from "./UserDetail";
import UserPhotos from "./UserPhotos";
import UserComments from "./UserComments";
import LoginRegister from "./LoginRegister";
import ProtectedRoute from "./ProtectedRoute";

function AppLayout() {
  const savedUser = localStorage.getItem("user");
  const [user, setUser] = useState(savedUser ? JSON.parse(savedUser) : null);
  const [reload, setReload] = useState(0);
  const navigate = useNavigate();

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setReload(reload + 1);
    navigate("/users/" + loggedInUser._id);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login-register");
  };

  const handleReload = () => {
    setReload(reload + 1);
  };

  const handleUpdateUser = (updatedUser) => {
    const newUser = {
      ...user,
      first_name: updatedUser.first_name,
      last_name: updatedUser.last_name,
    };
    localStorage.setItem("user", JSON.stringify(newUser));
    setUser(newUser);
    setReload(reload + 1);
  };

  return (
    <div>
      <TopBar user={user} onLogout={handleLogout} onReload={handleReload} />
      <div className="layout">
        <aside className="sidebar">
          <UserList user={user} reload={reload} onLogout={handleLogout} />
        </aside>
        <main className="content">
          <Routes>
            <Route
              path="/login-register"
              element={user ? <Navigate to={"/users/" + user._id} replace /> : <LoginRegister onLogin={handleLogin} />}
            />
            <Route
              path="/users/:userId"
              element={
                <ProtectedRoute user={user}>
                  <UserDetail currentUser={user} onUpdateUser={handleUpdateUser} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/photos/:userId"
              element={
                <ProtectedRoute user={user}>
                  <UserPhotos currentUser={user} reload={reload} onReload={handleReload} />
                </ProtectedRoute>
              }
            />
            <Route path="/comments/:userId" element={<ProtectedRoute user={user}><UserComments /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to={user ? "/users/" + user._id : "/login-register"} replace />} />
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
