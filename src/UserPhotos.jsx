import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

function UserPhotos({ reload, onReload }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState({});
  const [commentError, setCommentError] = useState({});

  useEffect(() => {
    const fetchPhotos = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/photosOfUser/" + userId, {
          headers: { Authorization: "Bearer " + token },
        });
        setPhotos(res.data);
      } catch (err) {
        setPhotos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPhotos();
  }, [userId, reload]);

  const handleAddComment = async (e, photoId) => {
    e.preventDefault();
    const text = (commentText[photoId] || "").trim();
    if (!text) {
      setCommentError({ ...commentError, [photoId]: "Comment cannot be empty." });
      return;
    }
    setCommentError({ ...commentError, [photoId]: "" });
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "/commentsOfPhoto/" + photoId,
        { comment: text },
        { headers: { Authorization: "Bearer " + token } }
      );
      const updated = photos.map((p) => {
        if (p._id === photoId) {
          return { ...p, comments: [...p.comments, res.data] };
        }
        return p;
      });
      setPhotos(updated);
      setCommentText({ ...commentText, [photoId]: "" });
      onReload();
    } catch (err) {
      setCommentError({
        ...commentError,
        [photoId]: err.response ? err.response.data : "Failed to add comment",
      });
    }
  };

  if (loading) return <p>Loading photos...</p>;
  if (photos.length === 0) return <p>This user does not have any photos.</p>;

  return (
    <div>
      {photos.map((photo) => (
        <div key={photo._id} className="card">
          <p><small>Posted on: {new Date(photo.date_time).toLocaleString()}</small></p>
          <img src={"/images/" + photo.file_name} alt="User photo" className="photo-img" />
          <h4>Comments:</h4>
          {photo.comments.length > 0 ? (
            photo.comments.map((c) => (
              <div key={c._id} className="comment-item">
                <Link to={"/users/" + c.user._id}>
                  <b>{c.user.first_name} {c.user.last_name}</b>
                </Link>{" "}
                <small>({new Date(c.date_time).toLocaleString()})</small>
                <p>{c.comment}</p>
              </div>
            ))
          ) : (
            <p>No comments yet.</p>
          )}
          <form className="comment-form" onSubmit={(e) => handleAddComment(e, photo._id)}>
            <input
              placeholder="Write a comment..."
              value={commentText[photo._id] || ""}
              onChange={(e) => setCommentText({ ...commentText, [photo._id]: e.target.value })}
            />
            <button type="submit">Post</button>
          </form>
          {commentError[photo._id] && <p className="error">{commentError[photo._id]}</p>}
        </div>
      ))}
    </div>
  );
}

export default UserPhotos;
