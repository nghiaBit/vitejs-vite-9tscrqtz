import React, { useEffect, useState } from "react";
import { Box, Card, CardActionArea, Divider, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import fetchModel, { getImageUrl } from "../../lib/fetchModelData";
import "./styles.css";

function formatDateTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function UserComments() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(null);
    fetchModel(`/user/${userId}`)
      .then((res) => setUser(res.data))
      .catch((err) => console.error(err));

    fetchModel(`/commentsOfUser/${userId}`)
      .then((res) => {
        setComments(res.data || []);
      })
      .catch((err) => {
        setError(err.message || "Failed to load comments");
      });
  }, [userId]);

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Box className="usercomments-container">
      <Typography variant="h5" className="usercomments-title">
        {user ? `Comments by ${user.first_name} ${user.last_name}` : "User Comments"}
      </Typography>

      <Divider className="usercomments-divider" />

      {comments.length === 0 ? (
        <Typography variant="body1" color="text.secondary">
          This user has not posted any comments yet.
        </Typography>
      ) : (
        comments.map((item) => (
          <Card key={item._id} variant="outlined" className="usercomments-card">
            <CardActionArea
              onClick={() => navigate(`/photos/${item.photo_owner_id}`)}
              className="usercomments-action"
            >
              <Box className="usercomments-row">
                <img
                  src={getImageUrl(item.file_name)}
                  alt="Photo thumbnail"
                  className="usercomments-thumb"
                />
                <Box className="usercomments-body">
                  <Typography variant="body1" className="usercomments-text">
                    "{item.comment}"
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Posted on: {formatDateTime(item.date_time)}
                  </Typography>
                </Box>
              </Box>
            </CardActionArea>
          </Card>
        ))
      )}
    </Box>
  );
}

export default UserComments;
