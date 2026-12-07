const { Schema, model } = require("mongoose");

const INSTITUTIONAL_DOMAIN = "@alumnos.iteso.mx";

const userSchema = new Schema({
  nombre: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: (v) => v.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN),
      message: `El correo debe ser institucional (${INSTITUTIONAL_DOMAIN})`,
    },
  },
  passwordHash: { type: String, required: true, select: false },
  carrera: { type: String, required: true, trim: true },
  telefono: { type: String, trim: true, match: /^[0-9 ]{10,14}$/ },
  foto: { type: String, default: "https://i.pravatar.cc/150" },
  descripcion: { type: String, maxlength: 200, default: "" },
  ratingConductor: { type: Number, default: 0, min: 0, max: 5 },
  ratingPasajero: { type: Number, default: 0, min: 0, max: 5 },
  tripsConductor: { type: Number, default: 0, min: 0 },
  tripsPasajero: { type: Number, default: 0, min: 0 },
}, { timestamps: { createdAt: "createdAt", updatedAt: false } });

userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    nombre: this.nombre,
    carrera: this.carrera,
    foto: this.foto,
    descripcion: this.descripcion,
    ratingConductor: this.ratingConductor,
    ratingPasajero: this.ratingPasajero,
    tripsConductor: this.tripsConductor,
    tripsPasajero: this.tripsPasajero,
  };
};

userSchema.methods.toPrivateJSON = function () {
  return {
    id: this._id,
    nombre: this.nombre,
    email: this.email,
    carrera: this.carrera,
    telefono: this.telefono,
    foto: this.foto,
    descripcion: this.descripcion,
    ratingConductor: this.ratingConductor,
    ratingPasajero: this.ratingPasajero,
    tripsConductor: this.tripsConductor,
    tripsPasajero: this.tripsPasajero,
    createdAt: this.createdAt,
  };
};

module.exports = model("User", userSchema);
module.exports.INSTITUTIONAL_DOMAIN = INSTITUTIONAL_DOMAIN;
