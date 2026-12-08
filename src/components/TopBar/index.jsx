import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import fetchModel, { postModel, uploadPhoto } from "../../lib/fetchModelData";

function TopBar({ user, onLogout, onPhotoUploaded }) {
  const location = useLocation();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [contextUser, setContextUser] = useState(null);
  const [status, setStatus] = useState("");

  const [view, userId] = location.pathname.split("/").filter(Boolean);

  useEffect(() => {
    if (user && userId && ["users", "photos", "comments"].includes(view)) {
      fetchModel(`/user/${userId}`)
        .then((res) => setContextUser(res.data))
        .catch(() => setContextUser(null));
    } else {
      setContextUser(null);
    }
  }, [user, view, userId]);

  const getContextText = () => {
    if (!user) return "Please Login";
    if (!contextUser) return "Photo Sharing App";
    const name = `${contextUser.first_name} ${contextUser.last_name}`;
    if (view === "photos") return `Photos of ${name}`;
    if (view === "comments") return `Comments of ${name}`;
    return name;
  };

  const handleLogout = async () => {
    try {
      await postModel("/admin/logout", {});
    } catch {}
    onLogout();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setStatus("Uploading...");
    try {
      await uploadPhoto(file);
      setStatus("");
      onPhotoUploaded();
      navigate(`/photos/${user._id}`);
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <header className="topbar">
      <strong>Vũ Quốc Nghĩa</strong>
      <div className="topbar-right">
        {user ? (
          <>
            <span>Hi {user.first_name}</span>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
            <button onClick={() => fileRef.current.click()}>Add Photo</button>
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
