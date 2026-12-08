import React, { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Divider,
  TextField,
  Typography,
} from "@mui/material";
import { useParams, Link } from "react-router-dom";
import "./styles.css";
import fetchModel, { getImageUrl, postModel } from "../../lib/fetchModelData";

const formatDate = (dateString) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function UserPhotos({ refreshKey, onDataUpdated }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentInputs, setCommentInputs] = useState({});
  const [commentErrors, setCommentErrors] = useState({});
  const [submittingPhotoId, setSubmittingPhotoId] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchModel(`/photosOfUser/${userId}`)
      .then((res) => {
        setPhotos(res.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching photos:", err);
        setPhotos([]);
        setLoading(false);
      });
  }, [userId, refreshKey]);

  const handleCommentChange = (photoId, value) => {
    setCommentInputs((prev) => ({ ...prev, [photoId]: value }));
    if (commentErrors[photoId]) {
      setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));
    }
  };

  const handleCommentSubmit = async (e, photoId) => {
    e.preventDefault();
    const text = (commentInputs[photoId] || "").trim();
    if (!text) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: "Comment cannot be empty.",
      }));
      return;
    }

    setSubmittingPhotoId(photoId);
    setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));

    try {
      const res = await postModel(`/commentsOfPhoto/${photoId}`, {
        comment: text,
      });
      const newComment = res.data;

      setPhotos((prevPhotos) =>
        prevPhotos.map((photo) =>
          photo._id === photoId
            ? { ...photo, comments: [...(photo.comments || []), newComment] }
            : photo
        )
      );
      setCommentInputs((prev) => ({ ...prev, [photoId]: "" }));
      if (onDataUpdated) {
        onDataUpdated();
      }
    } catch (err) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: err.message || "Failed to add comment.",
      }));
    } finally {
      setSubmittingPhotoId(null);
    }
  };

  if (loading) {
    return (
      <Box className="photos-container">
        <Typography variant="body1">Loading photos...</Typography>
      </Box>
    );
  }

  return (
    <Box className="photos-container">
      {photos.length === 0 ? (
        <Typography variant="h6">This user does not have any photos.</Typography>
      ) : (
        photos.map((photo) => (
          <Card key={photo._id} className="photo-card" elevation={2}>
            <CardHeader
              title={`Posted on: ${formatDate(photo.date_time)}`}
              titleTypographyProps={{ variant: "subtitle1", color: "text.secondary" }}
            />
            <CardMedia
              component="img"
              image={getImageUrl(photo.file_name)}
              alt="User uploaded photo"
              className="photo-media"
            />
            <CardContent>
              <Typography variant="h6" gutterBottom className="photo-comments-heading">
                Comments:
              </Typography>
              {photo.comments && photo.comments.length > 0 ? (
                photo.comments.map((comment) => (
                  <Box key={comment._id} className="photo-comment-item">
                    <Typography variant="subtitle2">
                      {comment.user ? (
                        <Link to={`/users/${comment.user._id}`} className="photo-comment-author">
                          {`${comment.user.first_name} ${comment.user.last_name}`}
                        </Link>
                      ) : (
                        "Unknown user"
                      )}
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                        className="photo-comment-date"
                      >
                        ({formatDate(comment.date_time)})
                      </Typography>
                    </Typography>
                    <Typography variant="body2" className="photo-comment-text">
                      {comment.comment}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary" className="photo-no-comments">
                  No comments yet.
                </Typography>
              )}

              <Divider className="photo-divider" />

              <Box
                component="form"
                onSubmit={(e) => handleCommentSubmit(e, photo._id)}
                className="photo-comment-form"
              >
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Write a comment..."
                  value={commentInputs[photo._id] || ""}
                  onChange={(e) => handleCommentChange(photo._id, e.target.value)}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={submittingPhotoId === photo._id}
                  className="photo-comment-submit"
                >
                  {submittingPhotoId === photo._id ? "Posting..." : "Post"}
                </Button>
              </Box>
              {commentErrors[photo._id] && (
                <Alert severity="error" className="photo-comment-error">
                  {commentErrors[photo._id]}
                </Alert>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}

export default UserPhotos;
