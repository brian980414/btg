import * as React from "react";
import {
  Box, Paper, Stack, Typography, TextField, Button, Alert, Link
} from "@mui/material";
import { forgotPassword } from "../lib/auth";
import { Link as RouterLink } from "react-router-dom";

export default function ForgotPassword() {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [devToken, setDevToken] = React.useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setDevToken("");
    const email = new FormData(e.currentTarget).get("email")?.toString().trim();
    if (!email) return setError("Email is required.");

    try {
      setLoading(true);
      const res = await forgotPassword(email);
      setSuccess("If this email exists, a reset link has been sent.");
      if (res.reset_token_dev) setDevToken(res.reset_token_dev); // DEV ONLY
    } catch (err) {
      setError("Something went wrong. Please try again.");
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
          <Typography variant="h5" fontWeight={800}>Forgot your password?</Typography>
          <Typography color="text.secondary">
            Enter your email and we’ll send you a link to reset it.
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}
          {devToken && (
            <Alert severity="info" sx={{ wordBreak: "break-all" }}>
              <b>DEV token (copy):</b><br />{devToken}
            </Alert>
          )}

          <TextField name="email" label="Email address" type="email" required autoFocus />
          <Button type="submit" variant="contained" size="large" disabled={loading}
            sx={{ py: 1.4, background: "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)" }}>
            {loading ? "Sending…" : "Send reset link"}
          </Button>

          <Typography variant="body2" textAlign="center">
            Remembered it? <Link component={RouterLink} to="/login" underline="hover">Back to sign in</Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
