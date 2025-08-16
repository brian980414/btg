import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Typography,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from "@mui/material";
import { listProducts } from "../lib/products";
import { subscribeToFund } from "../lib/subscription";
import { getCurrentClient } from "../lib/clients";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [client, setClient] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [prodData, clientData] = await Promise.all([
          listProducts(),
          getCurrentClient(),
        ]);
        setProducts(prodData);
        setClient(clientData);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleOpenSubscribe = (product) => {
    setSelectedProduct(product);
    setAmount("");
    setError("");
    setOpen(true);
  };

  const handleSubscribe = async () => {
    if (!amount || isNaN(amount)) {
      setError("Por favor ingrese un monto válido");
      return;
    }
    if (parseInt(amount) < selectedProduct.minimum_amount) {
      setError(`El monto mínimo para este fondo es ${selectedProduct.minimum_amount}`);
      return;
    }
    if (parseInt(amount) > (client?.current_balance || 0)) {
      setError("No tiene saldo disponible suficiente");
      return;
    }

    try {
      setSubmitting(true);
      await subscribeToFund(selectedProduct.id,{
        product_id: selectedProduct.id,
        amount: parseInt(amount),
      });
      alert("Suscripción realizada con éxito");
      setOpen(false);
      window.location.href = '/dashboard'
    } catch (err) {
      console.error(err);
      setError("Error al procesar la suscripción");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        background: "linear-gradient(180deg, #f4f1fa 0%, #f8f6fb 100%)",
        p: { xs: 2, md: 4 },
      }}
    >
      <Typography variant="h4" fontWeight={800} textAlign="center" mb={4}>
        Catálogo de Fondos de Inversión
      </Typography>

      <Grid container spacing={3}>
        {products.map((product) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "transform 0.2s ease",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
                },
              }}
            >
              {product.image_url && (
                <CardMedia
                  component="img"
                  height="160"
                  image={product.image_url}
                  alt={product.name}
                />
              )}
              <CardContent>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "primary.main" }}
                  gutterBottom
                >
                  {product.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Categoría: <strong>{product.product_type}</strong>
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  Monto mínimo:{" "}
                  <span style={{ color: "#E4007C" }}>
                    {new Intl.NumberFormat("es-CO", {
                      style: "currency",
                      currency: "COP",
                      minimumFractionDigits: 0,
                    }).format(product.minimum_amount)}
                  </span>
                </Typography>
              </CardContent>
              <CardActions sx={{ p: 2, pt: 0 }}>
                <Button
                  fullWidth
                  variant="contained"
                  sx={{
                    background:
                      "linear-gradient(90deg, #E4007C 0%, #D63A9D 45%, #3E2A7E 100%)",
                    color: "#fff",
                    fontWeight: 700,
                  }}
                  onClick={() => handleOpenSubscribe(product)}
                >
                  Suscribirme
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Modal de Suscripción */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Suscribirse a {selectedProduct?.name}
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Monto a invertir"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            fullWidth
          />
          <Typography variant="body2" color="text.secondary">
            Saldo disponible:{" "}
            <strong>
              {new Intl.NumberFormat("es-CO", {
                style: "currency",
                currency: "COP",
                minimumFractionDigits: 0,
              }).format(client?.current_balance || 0)}
            </strong>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSubscribe}
            disabled={submitting}
          >
            {submitting ? "Procesando..." : "Confirmar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
