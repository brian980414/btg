import { useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Container,
  FormControl,
  FormControlLabel,
  InputAdornment,
  IconButton,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { register } from "../lib/auth";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    phone_number: "",
    current_balance: 0,
    notification_type: "email",
    city: "",
    terms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const navigate = useNavigate(); 

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      alert("Passwords do not match");
      return;
    }
    if (!form.terms) {
      alert("You must accept the terms");
      return;
    }
    try {
      const payload = {
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        phone_number: form.phone_number,
        current_balance: form.current_balance,
        notification_type: form.notification_type,
        city: form.city,
      };
      const res = await register(payload);
    } catch (err) {
      alert("Error registering");
    }
    navigate("/login");
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          p: 4,
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 3,
        }}
      >
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Create your account
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Join and start building with our platform.
        </Typography>

        <TextField
          fullWidth
          label="Full name"
          name="full_name"
          value={form.full_name}
          onChange={handleChange}
          margin="normal"
          required
        />
        <TextField
          fullWidth
          label="Email address"
          name="email"
          value={form.email}
          onChange={handleChange}
          margin="normal"
          required
          type="email"
        />
        <TextField
          fullWidth
          label="Phone number"
          name="phone_number"
          value={form.phone_number}
          onChange={handleChange}
          margin="normal"
        />
        <FormControl fullWidth margin="normal">
          <Select
            name="notification_type"
            value={form.notification_type}
            onChange={handleChange}
          >
            <MenuItem value="email">Email</MenuItem>
            <MenuItem value="sms">SMS</MenuItem>
          </Select>
        </FormControl>
        <TextField
          fullWidth
          label="City"
          name="city"
          value={form.city}
          onChange={handleChange}
          margin="normal"
        />

        <TextField
          fullWidth
          label="Current balance"
          name="current_balance"
          type="number"
          value={form.current_balance}
          onChange={handleChange}
          margin="normal"
          required
          inputProps={{ min: 500000 }}
        />

        <TextField
          fullWidth
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          value={form.password}
          onChange={handleChange}
          margin="normal"
          required
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <TextField
          fullWidth
          label="Confirm password"
          name="confirm_password"
          type={showConfirm ? "text" : "password"}
          value={form.confirm_password}
          onChange={handleChange}
          margin="normal"
          required
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={form.terms}
              onChange={(e) =>
                setForm({ ...form, terms: e.target.checked })
              }
              name="terms"
            />
          }
          label={
            <>
              I agree to the{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer">
                Terms
              </a>{" "}
              and{" "}
              <a href="/privacy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </a>
              .
            </>
          }
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{
            mt: 2,
            background: "linear-gradient(to right, #ec008c, #673ab7)",
            color: "#fff",
            fontWeight: "bold",
          }}
        >
          Create account
        </Button>

        <Typography
          variant="body2"
          align="center"
          sx={{ mt: 2 }}
        >
          Already have an account?{" "}
          <a href="/login" style={{ color: "#ec008c" }}>
            Sign in
          </a>
        </Typography>
      </Box>
    </Container>
  );
}

