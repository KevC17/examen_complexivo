import { useEffect, useState } from "react";
import {
  Container, Paper, Typography, TextField, Button, Stack,
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Alert, FormControlLabel, Switch
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { type Tables, listTablesApi, createTableApi, updateTableApi, deleteTableApi } from "../api/table.api";

export default function AdminTablesPage() {
  const [items, setItems] = useState<Tables[]>([]);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState(0);
  const [available, setAvailable] = useState(true);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const data = await listTablesApi();
      setItems(data.results); // DRF paginado
    } catch {
      setError("No se pudo cargar tables. ¿Login? ¿Token admin?");
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      setError("");
      if (!name.trim()) return setError("Name requerido");
      if (capacity <= 0) return setError("La capacidad no puede ser menor a 0")
      if (editId) await updateTableApi(editId, name.trim(), capacity, available);
      else await createTableApi(name.trim(), capacity, available);

      setName("");
      setEditId(null);
      await load();
    } catch {
      setError("No se pudo guardar table. ¿Token admin?");
    }
  };

  const startEdit = (m: Tables) => {
    setEditId(m.id);
    setName(m.name);
    setCapacity(m.capacity);
    setAvailable(m.is_available);
  };

  const remove = async (id: number) => {
    try {
      setError("");
      await deleteTableApi(id);
      await load();
    } catch {
      setError("No se pudo eliminar table. ¿Orders asociados? ¿Token admin?");
    }
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Admin Tables (Privado)</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
          <TextField label="Name table" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
          <TextField label="Capacity" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} fullWidth />
          <FormControlLabel control={
            <Switch checked={available} onChange={(e) => setAvailable(e.target.checked)} />
          } label={available ? "Disponible" : "No Disponible"} />
          <Button variant="contained" onClick={save}>{editId ? "Actualizar" : "Crear"}</Button>
          <Button variant="outlined" onClick={() => { setName(""); setEditId(null); setCapacity(0); setAvailable(true)}}>Limpiar</Button>
          <Button variant="outlined" onClick={load}>Refrescar</Button>
        </Stack>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Capacity</TableCell>
              <TableCell>Is Available?</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((m) => (
              <TableRow key={m.id}>
                <TableCell>{m.id}</TableCell>
                <TableCell>{m.name}</TableCell>
                <TableCell>{m.capacity}</TableCell>
                <TableCell>{m.is_available}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => startEdit(m)}><EditIcon /></IconButton>
                  <IconButton onClick={() => remove(m.id)}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}