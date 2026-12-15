import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

function TopBar({ user, onLogout, onReload }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [contextUser, setContextUser] = useState(null); // thông tin chủa người có trang được xem
  const [showUpload, setShowUpload] = useState(false); // quyết định có hiện ô chọn file?
  const [status, setStatus] = useState("");

  //Đọc URL để biết đang xem trang nào /photos/id-an => ["", "photos", "id-an"]
  const parts = location.pathname.split("/");
  const view = parts[1];
  const userId = parts[2];

  useEffect(() => {
    if (user && userId && (view === "users" || view === "photos" || view === "comments")) {
      const token = localStorage.getItem("token");
      axios
        .get("/user/" + userId, {
          headers: { Authorization: "Bearer " + token },
        })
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
      const token = localStorage.getItem("token");
      await axios.post("/admin/logout", {}, {
        headers: { Authorization: "Bearer " + token },
      });
    } catch (err) {}
    onLogout();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setStatus("Uploading...");
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("uploadedphoto", file);
      await axios.post("/photos/new", formData, {
        headers: { Authorization: "Bearer " + token },
      });
      setStatus("");
      setShowUpload(false);
      onReload();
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
