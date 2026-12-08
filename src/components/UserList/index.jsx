import React, { useEffect, useState } from "react";
import {
  Box,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserList({ currentUser, refreshKey }) {
  const [users, setUsers] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      setUsers([]);
      return;
    }

    fetchModel("/user/list")
      .then((res) => {
        setUsers(res.data || []);
      })
      .catch((err) => {
        console.error("Error loading user list:", err);
        setUsers([]);
      });
  }, [currentUser, refreshKey]);

  if (!currentUser) {
    return (
      <Box className="userlist-empty">
        <Typography variant="body2" color="text.secondary">
          Please log in to view the user list.
        </Typography>
      </Box>
    );
  }

  return (
    <List component="nav" disablePadding>
      {users.map((user) => {
        const isSelected =
          location.pathname.startsWith(`/users/${user._id}`) ||
          location.pathname.startsWith(`/photos/${user._id}`) ||
          location.pathname.startsWith(`/comments/${user._id}`);

        return (
          <React.Fragment key={user._id}>
            <ListItem
              disablePadding
              secondaryAction={
                <Box className="userlist-badges">
                  <span className="userlist-photo-badge" title="Photos count">
                    {user.photo_count || 0}
                  </span>
                  <button
                    type="button"
                    className="userlist-comment-badge"
                    title="Comments count - Click to view comments"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/comments/${user._id}`);
                    }}
                  >
                    {user.comment_count || 0}
                  </button>
                </Box>
              }
            >
              <ListItemButton
                component={Link}
                to={`/users/${user._id}`}
                selected={isSelected}
                className="userlist-item-btn"
              >
                <ListItemText primary={`${user.first_name} ${user.last_name}`} />
              </ListItemButton>
            </ListItem>
            <Divider />
          </React.Fragment>
        );
      })}
    </List>
  );
}

export default UserList;
