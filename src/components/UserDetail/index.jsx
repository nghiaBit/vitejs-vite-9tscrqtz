import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");
        const res = await fetchModel("/user/" + userId);
        setUser(res.data);
      } catch (err) {
        setError(err.response ? err.response.data : "Failed to load user");
      }
    };
    fetchData();
  }, [userId]);

  if (error) return <p className="error">{error}</p>;
  if (!user) return <p>Loading...</p>;

  return (
    <div className="card">
      <h2>{user.first_name} {user.last_name}</h2>
      <p><b>Occupation:</b> {user.occupation}</p>
      <p><b>Location:</b> {user.location}</p>
      <p><b>Description:</b> {user.description}</p>
      <Link to={"/photos/" + user._id}>View Photos</Link>
    </div>
  );
}

export default UserDetail;
