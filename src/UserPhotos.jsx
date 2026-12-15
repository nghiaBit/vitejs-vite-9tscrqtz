import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

function UserPhotos({ currentUser, reload, onReload }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState({});
  const [commentError, setCommentError] = useState({});
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editError, setEditError] = useState("");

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
      const msg = err.response && typeof err.response.data === "string" ? err.response.data : "";
      setCommentError({
        ...commentError,
        [photoId]: msg && !msg.startsWith("<") ? msg : "Failed to add comment",
      });
    }
  };

  const handleUpdateComment = async (e, photoId, commentId) => {
    e.preventDefault();
    if (!editText.trim()) {
      setEditError("Comment cannot be empty.");
      return;
    }
    setEditError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        "/commentsOfPhoto/" + commentId,
        { comment: editText.trim() },
        { headers: { Authorization: "Bearer " + token } }
      );
      const updated = photos.map((p) => {
        if (p._id !== photoId) return p;
        return {
          ...p,
          comments: p.comments.map((c) => (c._id === commentId ? { ...c, comment: res.data.comment } : c)),
        };
      });
      setPhotos(updated);
      setEditId(null);
      setEditText("");
    } catch (err) {
      const msg = err.response && typeof err.response.data === "string" ? err.response.data : "";
      setEditError(msg && !msg.startsWith("<") ? msg : "Failed to update comment");
    }
  };

  const handleDeleteComment = async (photoId, commentId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete("/commentsOfPhoto/" + commentId, {
        headers: { Authorization: "Bearer " + token },
      });
      const updated = photos.map((p) => {
        if (p._id !== photoId) return p;
        return {
          ...p,
          comments: p.comments.filter((c) => c._id !== commentId),
        };
      });
      setPhotos(updated);
      onReload();
    } catch (err) {
      const msg = err.response && typeof err.response.data === "string" ? err.response.data : "";
      alert(msg && !msg.startsWith("<") ? msg : "Failed to delete comment");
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

                {editId === c._id ? (
                  <>
                    <form className="comment-form" onSubmit={(e) => handleUpdateComment(e, photo._id, c._id)}>
                      <input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                      />
                      <button type="submit" className="btn-sm">Save</button>
                      <button
                        type="button"
                        className="btn-sm btn-secondary"
                        onClick={() => {
                          setEditId(null);
                          setEditError("");
                        }}
                      >
                        Cancel
                      </button>
                    </form>
                    {editError && <p className="error">{editError}</p>}
                  </>
                ) : (
                  <>
                    <p>{c.comment}</p>
                    {currentUser && currentUser._id === c.user._id && (
                      <div className="comment-actions">
                        <button
                          type="button"
                          className="btn-sm btn-secondary"
                          onClick={() => {
                            setEditId(c._id);
                            setEditText(c.comment);
                            setEditError("");
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-sm btn-danger"
                          onClick={() => handleDeleteComment(photo._id, c._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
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
