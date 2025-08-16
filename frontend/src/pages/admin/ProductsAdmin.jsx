// src/pages/ProductsAdmin.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from "@mui/material";
import { listProducts, createProduct, updateProduct, deleteProduct } from "../../lib/products";
import { Edit, Delete } from "@mui/icons-material";

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", product_type: "", minimum_amount: "", image_url: "" });

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const data = await listProducts();
    setProducts(data);
  }

  function handleOpen(product = null) {
    setEditing(product);
    setForm(product || { name: "", product_type: "", minimum_amount: 0, image_url: "" });
    setOpen(true);
  }

  async function handleSave() {
    if (editing) {
      await updateProduct(editing.id, form);
    } else {
      await createProduct(form);
    }
    setOpen(false);
    fetchProducts();
  }

  async function handleDelete(id) {
    if (window.confirm("¿Eliminar este producto?")) {
      await deleteProduct(id);
      fetchProducts();
    }
  }
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" fontWeight={800} mb={3}>
        Administración de Fondos
      </Typography>
      <Button
        variant="contained"
        sx={{ mb: 3 }}
        onClick={() => handleOpen()}
      >
        Crear nuevo fondo
      </Button>

      <Grid container spacing={2}>
        {products.map((p) => (
          <Grid item xs={12} md={6} key={p.id}>
            <Box
              sx={{
                border: "1px solid #ddd",
                borderRadius: 2,
                p: 2,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography fontWeight={700}>{p.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {p.product_type} - ${p.minimum_amount}
                </Typography>
              </Box>
              <Box>
                <IconButton color="primary" onClick={() => handleOpen(p)}>
                  <Edit />
                </IconButton>
                <IconButton color="error" onClick={() => handleDelete(p.id)}>
                  <Delete />
                </IconButton>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Dialog
        open={open}
        onClose={() => setOpen(false)} // se cerrará al hacer clic fuera o presionar ESC
        fullWidth
        maxWidth="sm" // opciones: 'xs', 'sm', 'md', 'lg', 'xl'
        PaperProps={{
            sx: {
            borderRadius: 3,
            p: 2,
            },
        }}
        >
        <DialogTitle sx={{ fontWeight: 700, textAlign: "center" }}>
            {editing ? "Editar Fondo" : "Nuevo Fondo"}
        </DialogTitle>

        <DialogContent
            sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
            }}
        >
            <TextField
            label="Nombre"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            fullWidth
            />
            <TextField
            label="Categoría"
            value={form.product_type}
            onChange={(e) => setForm({ ...form, product_type: e.target.value })}
            fullWidth
            />
            <TextField
            label="Monto mínimo"
            type="number"
            value={form.minimum_amount}
            onChange={(e) => setForm({ ...form, minimum_amount: Number(e.target.value) })}
            fullWidth
            />
            <TextField
            label="URL de la imagen"
            value={form.image_url}
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            fullWidth
            />
        </DialogContent>

        <DialogActions sx={{ justifyContent: "center", mt: 1 }}>
            <Button onClick={() => setOpen(false)} variant="outlined" color="inherit">
            Cancelar
            </Button>
            <Button variant="contained" onClick={handleSave}>
            Guardar
            </Button>
        </DialogActions>
        </Dialog>

    </Box>
  );
}
