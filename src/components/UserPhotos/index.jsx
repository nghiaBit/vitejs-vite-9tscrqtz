import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import fetchModel, { getImageUrl, postModel } from "../../lib/fetchModelData";

function CommentForm({ photoId, onCommentAdded }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Comment cannot be empty.");
      return;
    }
    setError("");
    try {
      const res = await postModel("/commentsOfPhoto/" + photoId, { comment: text.trim() });
      onCommentAdded(photoId, res.data);
      setText("");
    } catch (err) {
      setError(err.response ? err.response.data : "Failed to add comment");
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <input
        placeholder="Write a comment..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit">Post</button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}

function UserPhotos({ refreshKey, onDataUpdated }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetchModel("/photosOfUser/" + userId);
        setPhotos(res.data);
      } catch (err) {
        setPhotos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, refreshKey]);

  const handleCommentAdded = (photoId, newComment) => {
    const updated = photos.map((p) => {
      if (p._id === photoId) {
        return { ...p, comments: [...p.comments, newComment] };
      }
      return p;
    });
    setPhotos(updated);
    onDataUpdated();
  };

  if (loading) return <p>Loading photos...</p>;
  if (photos.length === 0) return <p>This user does not have any photos.</p>;

  return (
    <div>
      {photos.map((photo) => (
        <div key={photo._id} className="card">
          <p><small>Posted on: {new Date(photo.date_time).toLocaleString()}</small></p>
          <img src={getImageUrl(photo.file_name)} alt="User photo" className="photo-img" />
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
          <CommentForm photoId={photo._id} onCommentAdded={handleCommentAdded} />
        </div>
      ))}
    </div>
  );
}

export default UserPhotos;
