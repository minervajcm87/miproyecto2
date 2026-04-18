const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createClient } = require("@supabase/supabase-js");
const cors = require("cors");
require("dotenv").config();
const verificarToken = require("./middleware/verificarToken");

const app = express();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Bienvenidos a mi primera API");
});

app.get("/saludo", (req, res) => {
  res.send("Hola");
});

app.get("/api/perfil", verificarToken, (req, res) => {
  res.json({
    mensaje: "authorized_access",
    usuario: req.user,
  });
});

/* =========================
   LOGIN Y REGISTRO
========================= */

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data: usuario, error: errFind } = await supabase
      .from("usuarios")
      .select("*")
      .eq("email", email)
      .single();

    if (errFind || !usuario) {
      return res.status(400).json({
        error: "Usuario o contraseña incorrectos",
      });
    }

    const esValido = await bcrypt.compare(password, usuario.password);

    if (!esValido) {
      return res.status(400).json({
        error: "Usuario o contraseña incorrectos",
      });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      mensaje: "bienvenido",
      token,
      user: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Error al iniciar sesión",
      details: error.message,
    });
  }
});

app.post("/api/registro", async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    const { data: usuarioExistente } = await supabase
      .from("usuarios")
      .select("*")
      .eq("email", email)
      .single();

    if (usuarioExistente) {
      return res.status(400).json({
        error: "El email ya está registrado",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordEncriptada = await bcrypt.hash(password, salt);

    const { error } = await supabase
      .from("usuarios")
      .insert([{ nombre, email, password: passwordEncriptada }]);

    if (error) throw error;

    res.status(201).json({
      mensaje: "Usuario registrado exitosamente",
    });
  } catch (error) {
    res.status(500).json({
      error: "UPS. Error al registrar el usuario",
      details: error.message,
    });
  }
});

/* =========================
   PROYECTOS (SEGURO)
========================= */

// Obtener solo los proyectos del usuario autenticado
app.get("/api/proyectos", verificarToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const { data, error } = await supabase
      .from("proyectos")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      error: "Error al cargar los proyectos",
      details: error.message,
    });
  }
});

// Obtener un proyecto por id, solo si pertenece al usuario autenticado
app.get("/api/proyectos/:id", verificarToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const { data, error } = await supabase
      .from("proyectos")
      .select("*")
      .eq("id", req.params.id)
      .eq("user_id", user_id)
      .single();

    if (error) throw error;

    res.status(200).json(data);
  } catch (error) {
    res.status(404).json({
      error: "Proyecto no encontrado o no autorizado",
      details: error.message,
    });
  }
});

// Crear proyecto usando el user_id del token, no del frontend
app.post("/api/proyectos", verificarToken, async (req, res) => {
  try {
    const { nombre, descripcion, url, software } = req.body;
    const user_id = req.user.id;

    if (!nombre || !descripcion || !url) {
      return res.status(400).json({
        error: "Faltan campos obligatorios",
      });
    }

    const { data, error } = await supabase
      .from("proyectos")
      .insert([
        {
          nombre,
          descripcion,
          url,
          software: software || null,
          user_id,
        },
      ])
      .select();

    if (error) throw error;

    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({
      error: "Error al guardar el proyecto",
      details: error.message,
    });
  }
});

// Actualizar proyecto solo si pertenece al usuario autenticado
app.put("/api/proyectos/:id", verificarToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { nombre, descripcion, url, software } = req.body;

    const { data, error } = await supabase
      .from("proyectos")
      .update({
        nombre,
        descripcion,
        url,
        software: software || null,
      })
      .eq("id", req.params.id)
      .eq("user_id", user_id)
      .select();

    if (error) throw error;

    if (!data.length) {
      return res.status(403).json({
        error: "No autorizado para modificar este proyecto",
      });
    }

    res.status(200).json(data[0]);
  } catch (error) {
    res.status(400).json({
      error: "Error al actualizar",
      details: error.message,
    });
  }
});

// Eliminar proyecto solo si pertenece al usuario autenticado
app.delete("/api/proyectos/:id", verificarToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const { error } = await supabase
      .from("proyectos")
      .delete()
      .eq("id", req.params.id)
      .eq("user_id", user_id);

    if (error) throw error;

    res.json({
      mensaje: "Proyecto eliminado correctamente",
    });
  } catch (error) {
    res.status(400).json({
      error: "Error al eliminar",
      details: error.message,
    });
  }
});

/* =========================
   BOLETÍN
========================= */

app.post("/api/boletin", async (req, res) => {
  try {
    let { correo } = req.body;

    correo = (correo || "").trim();

    if (!correo) {
      return res.status(400).json({
        error: "required_email",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(correo)) {
      return res.status(400).json({
        error: "invalid_email",
      });
    }

    const { data, error } = await supabase
      .from("boletin")
      .insert([
        {
          correo,
          fecha_registro: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;

    return res.status(201).json({
      message: "success",
      data,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: "duplicate",
      });
    }

    return res.status(500).json({
      error: "server_error",
      details: error.message,
    });
  }
});

/* =========================
   CONTACTO
========================= */

app.post("/api/contacto", async (req, res) => {
  try {
    const { nombre, correo, comentario } = req.body;

    if (!nombre || !correo || !comentario) {
      return res.status(400).json({
        error: "Todos los campos son obligatorios",
      });
    }

    const { data, error } = await supabase
      .from("contactos")
      .insert([
        {
          nombre,
          correo,
          comentario,
        },
      ])
      .select();

    if (error) throw error;

    res.status(201).json({
      mensaje: "Su comentario ha sido enviado satisfactoriamente",
      data,
    });
  } catch (error) {
    res.status(500).json({
      error: "Error al guardar el comentario",
      details: error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});