import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setError("");
        const token = localStorage.getItem("token");
        const res = await axios.get("/user/" + userId, {
          headers: { Authorization: "Bearer " + token },
        });
        setUser(res.data);
      } catch (err) {
        setError("Failed to load user");
      }
    };
    fetchUser();
  }, [userId]);

  if (error) return <p className="error">{error}</p>;
  if (!user) return <p>Loading...</p>;

  return (
    <div className="card">
      <h2>{user.first_name} {user.last_name}</h2>
      <p><b>Occupation:</b> {user.occupation}</p>
      <p><b>Location:</b> {user.location}</p>
      <p><b>Description:</b> {user.description}</p>
      <div className="btn-group">
        <Link to={"/photos/" + user._id} className="btn-primary">
          View Photos
        </Link>
      </div>
    </div>
  );
}

export default UserDetail;
