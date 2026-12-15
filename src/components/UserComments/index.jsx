import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

function UserComments() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");
        const token = localStorage.getItem("token");
        const headers = { Authorization: "Bearer " + token };
        const uRes = await axios.get("/user/" + userId, { headers });
        const cRes = await axios.get("/commentsOfUser/" + userId, { headers });
        setUser(uRes.data);
        setComments(cRes.data);
      } catch (err) {
        setError(err.response ? err.response.data : "Failed to load comments");
      }
    };
    fetchData();
  }, [userId]);

  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <h2>{user ? "Comments by " + user.first_name + " " + user.last_name : "User Comments"}</h2>
      {comments.length === 0 ? (
        <p>This user has not posted any comments yet.</p>
      ) : (
        comments.map((c) => (
          <Link key={c._id} to={"/photos/" + c.photo_owner_id} className="card comment-row">
            <img src={"/images/" + c.file_name} alt="Thumbnail" className="thumb" />
            <div>
              <p>"{c.comment}"</p>
              <small>{new Date(c.date_time).toLocaleString()}</small>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}

export default UserComments;
