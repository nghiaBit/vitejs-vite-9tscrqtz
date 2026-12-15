import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

function UserDetail({ currentUser, onUpdateUser }) {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    occupation: "",
    location: "",
    description: "",
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setError("");
        setEditing(false);
        setSaveError("");
        const token = localStorage.getItem("token");
        const res = await axios.get("/user/" + userId, {
          headers: { Authorization: "Bearer " + token },
        });
        setUser(res.data);
      } catch (err) {
        setError(err.response ? err.response.data : "Failed to load user");
      }
    };
    fetchUser();
  }, [userId]);

  const handleStartEdit = () => {
    setForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      occupation: user.occupation || "",
      location: user.location || "",
      description: user.description || "",
    });
    setSaveError("");
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    if (!form.first_name.trim() || !form.last_name.trim()) {
      setSaveError("First name and last name are required.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put("/user/" + userId, form, {
        headers: { Authorization: "Bearer " + token },
      });
      setUser(res.data);
      setEditing(false);
      onUpdateUser(res.data);
    } catch (err) {
      const msg = err.response && typeof err.response.data === "string" ? err.response.data : "";
      setSaveError(msg && !msg.startsWith("<") ? msg : "Failed to update profile");
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!user) return <p>Loading...</p>;

  const isOwnProfile = currentUser && currentUser._id === user._id;

  return (
    <div className="card">
      {editing ? (
        <form onSubmit={handleSave}>
          <h3>Edit Profile</h3>
          {saveError && <p className="error">{saveError}</p>}
          <input
            placeholder="First Name *"
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
          />
          <input
            placeholder="Last Name *"
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
          />
          <input
            placeholder="Occupation"
            value={form.occupation}
            onChange={(e) => setForm({ ...form, occupation: e.target.value })}
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="btn-group">
            <button type="submit">Save</button>
            <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <h2>{user.first_name} {user.last_name}</h2>
          <p><b>Occupation:</b> {user.occupation}</p>
          <p><b>Location:</b> {user.location}</p>
          <p><b>Description:</b> {user.description}</p>
          <div className="btn-group">
            <Link to={"/photos/" + user._id} className="btn-primary">
              View Photos
            </Link>
            {isOwnProfile && (
              <button type="button" className="btn-secondary" onClick={handleStartEdit}>
                Edit Profile
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default UserDetail;
