// Formato de respuesta consistente en toda la API, documentado en el
// reporte de requerimientos de back-end (sección "Formato de respuestas").

function ok(res, data, message = "OK", status = 200) {
  return res.status(status).json({ success: true, message, data });
}

function created(res, data, message = "Creado correctamente") {
  return ok(res, data, message, 201);
}

function fail(res, status, message, errors = undefined) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
}

module.exports = { ok, created, fail };
