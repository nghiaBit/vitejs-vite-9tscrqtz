import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import fetchModel, { getImageUrl } from "../../lib/fetchModelData";

function UserComments() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");
        const uRes = await fetchModel("/user/" + userId);
        const cRes = await fetchModel("/commentsOfUser/" + userId);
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
            <img src={getImageUrl(c.file_name)} alt="Thumbnail" className="thumb" />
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
