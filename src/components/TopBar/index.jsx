import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import fetchModel, { postModel, uploadPhoto } from "../../lib/fetchModelData";

function TopBar({ user, onLogout, onPhotoUploaded }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [contextUser, setContextUser] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [status, setStatus] = useState("");

  const parts = location.pathname.split("/");
  const view = parts[1];
  const userId = parts[2];

  useEffect(() => {
    if (user && userId && (view === "users" || view === "photos" || view === "comments")) {
      fetchModel("/user/" + userId)
        .then((res) => setContextUser(res.data))
        .catch(() => setContextUser(null));
    } else {
      setContextUser(null);
    }
  }, [user, view, userId]);

  const getContextText = () => {
    if (!user) return "Please Login";
    if (!contextUser) return "Photo Sharing App";
    const name = contextUser.first_name + " " + contextUser.last_name;
    if (view === "photos") return "Photos of " + name;
    if (view === "comments") return "Comments of " + name;
    return name;
  };

  const handleLogout = async () => {
    try {
      await postModel("/admin/logout", {});
    } catch (err) {}
    onLogout();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setStatus("Uploading...");
    try {
      await uploadPhoto(file);
      setStatus("");
      setShowUpload(false);
      onPhotoUploaded();
      navigate("/photos/" + user._id);
    } catch (err) {
      setStatus(err.response ? err.response.data : "Upload failed");
    }
  };

  return (
    <header className="topbar">
      <strong>Vũ Quốc Nghĩa</strong>
      <div className="topbar-right">
        {user ? (
          <>
            <span>Hi {user.first_name}</span>
            <button onClick={() => setShowUpload(!showUpload)}>Add Photo</button>
            {showUpload && <input type="file" accept="image/*" onChange={handleFileChange} />}
            <button onClick={handleLogout}>Logout</button>
            {status && <span>{status}</span>}
            <strong>{getContextText()}</strong>
          </>
        ) : (
          <span>Please Login</span>
        )}
      </div>
    </header>
  );
}

export default TopBar;
