import React, { useState, useEffect, useRef } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Toolbar,
  Typography,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import "./styles.css";
import fetchModel, { postModel, uploadPhoto } from "../../lib/fetchModelData";

function TopBar({ currentUser, onLogout, onPhotoUploaded }) {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [contextUser, setContextUser] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const parts = location.pathname.split("/").filter(Boolean);
  const viewType = parts[0] || "";
  const userId = parts[1] || "";

  useEffect(() => {
    if (currentUser && userId && ["users", "photos", "comments"].includes(viewType)) {
      fetchModel(`/user/${userId}`)
        .then((res) => setContextUser(res.data))
        .catch(() => setContextUser(null));
    } else {
      setContextUser(null);
    }
  }, [currentUser, userId, viewType]);

  const getContextText = () => {
    if (!currentUser) {
      return "Please Login";
    }
    if (contextUser) {
      const fullName = `${contextUser.first_name} ${contextUser.last_name}`;
      if (viewType === "users") {
        return fullName;
      }
      if (viewType === "photos") {
        return `Photos of ${fullName}`;
      }
      if (viewType === "comments") {
        return `Comments of ${fullName}`;
      }
    }
    return "Photo Sharing App";
  };

  const handleLogoutClick = async () => {
    try {
      await postModel("/admin/logout", {});
    } catch (err) {
    } finally {
      onLogout();
      navigate("/login-register");
    }
  };

  const handleOpenUpload = () => {
    setSelectedFile(null);
    setUploadError("");
    setUploadOpen(true);
  };

  const handleCloseUpload = () => {
    if (!uploading) {
      setUploadOpen(false);
      setSelectedFile(null);
      setUploadError("");
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      setUploadError("Please choose a photo file first.");
      return;
    }

    setUploading(true);
    setUploadError("");
    try {
      await uploadPhoto(selectedFile);
      setUploadOpen(false);
      setSelectedFile(null);
      setSnackbarMessage("Photo uploaded successfully!");
      if (onPhotoUploaded) {
        onPhotoUploaded();
      }
      navigate(`/photos/${currentUser._id}`);
    } catch (err) {
      setUploadError(err.message || "Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <AppBar className="topbar-appBar" position="fixed">
        <Toolbar sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
          <Typography variant="h5" color="inherit" noWrap>
            Vũ Quốc Nghĩa
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {currentUser ? (
              <>
                <Typography variant="subtitle1" color="inherit" sx={{ fontWeight: 500 }}>
                  Hi {currentUser.first_name}
                </Typography>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  onClick={handleOpenUpload}
                >
                  Add Photo
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  onClick={handleLogoutClick}
                >
                  Logout
                </Button>
                <Typography variant="h6" color="inherit" noWrap sx={{ ml: 1 }}>
                  {getContextText()}
                </Typography>
              </>
            ) : (
              <Typography variant="h6" color="inherit">
                Please Login
              </Typography>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Dialog open={uploadOpen} onClose={handleCloseUpload} maxWidth="xs" fullWidth>
        <DialogTitle>Add New Photo</DialogTitle>
        <DialogContent>
          {uploadError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadError}
            </Alert>
          )}
          <Box sx={{ mt: 1 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                setSelectedFile(e.target.files && e.target.files[0] ? e.target.files[0] : null);
                setUploadError("");
              }}
            />
          </Box>
          {selectedFile && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Selected: {selectedFile.name}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseUpload} disabled={uploading}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUploadSubmit}
            disabled={uploading || !selectedFile}
          >
            {uploading ? "Uploading..." : "Upload"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(snackbarMessage)}
        autoHideDuration={3000}
        onClose={() => setSnackbarMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbarMessage("")}
          severity="success"
          variant="filled"
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
}

export default TopBar;
