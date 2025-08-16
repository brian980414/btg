import * as React from "react";
import {
  Box, Paper, Stack, Typography, TextField, Button,
  InputAdornment, IconButton, Alert, Link
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useLocation, Link as RouterLink, useNavigate } from "react-router-dom";
import { resetPassword } from "../lib/auth";

function useQueryToken() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  return params.get("token") || "";
}

export default function ResetPassword() {
  const nav = useNavigate();
  const initialToken = useQueryToken();
  const [token, setToken] = React.useState(initialToken);
  const [show1, setShow1] = React.useState(false);
  const [show2, setShow2] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    const form = new FormData(e.currentTarget);
    const p1 = form.get("password")?.toString();
    const p2 = form.get("confirm")?.toString();
    if (!token) return setError("Missing token.");
    if (!p1 || p1.length < 8) return setError("Password must be at least 8 characters.");
    if (p1 !== p2) return setError("Passwords do not match.");

    try {
      setLoading(true);
      await resetPassword(token, p1);
      setSuccess("Your password has been updated. You can sign in now.");
      setTimeout(() => nav("/login", { replace: true }), 1200);
    } catch (err) {
      const msg = err?.response?.data?.detail || "Invalid or expired token.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: "100dvh",
      display: "grid",
      placeItems: "center",
      p: 2,
      background:
        "radial-gradient(1200px 700px at 10% -10%, rgba(228,0,124,.20), transparent 60%)," +
        "radial-gradient(900px 600px at 110% 10%, rgba(62,42,126,.18), transparent 60%)," +
        "linear-gradient(180deg, #fff, #f4f1fa 60%, #f8f6fb)",
    }}>
      <Paper elevation={0} sx={{ width: "100%", maxWidth: 520, p: { xs: 3, md: 5 } }}>
        <Stack spacing={3} component="form" onSubmit={onSubmit}>
          <Typography variant="h5" fontWeight={800}>Reset your password</Typography>
          <Typography color="text.secondary">
            Paste your token or open this page from the reset link.
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <TextField
            name="token"
            label="Reset token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            helperText="In dev, copy it from the Forgot Password response."
          />
          <TextField
            name="password"
            label="New password"
            type={show1 ? "text" : "password"}
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShow1((s) => !s)} edge="end">
                    {show1 ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            name="confirm"
            label="Confirm password"
            type={show2 ? "text" : "password"}
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShow2((s) => !s)} edge="end">
                    {show2 ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button type="submit" variant="contained" size="large" disabled={loading}
            sx={{ py: 1.4,
              background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)"
            }}>
            {loading ? "Updating…" : "Update password"}
          </Button>

          <Typography variant="body2" textAlign="center">
            Back to <Link component={RouterLink} to="/login" underline="hover">Sign in</Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
