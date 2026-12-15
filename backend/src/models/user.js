import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    // Mismo valor que ownerId en routines y workouts. La contraseña la guarda Firebase, no MongoDB.
    firebaseUid: {
      type: String,
      required: true,
      unique: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      maxlength: 254
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    // Datos deportivos del perfil (todos opcionales).
    heightCm: { type: Number, min: 100, max: 250, default: null, validate: { validator: (v) => v == null || Number.isInteger(v), message: 'La estatura debe ser un número entero.' } },
    weightKg: { type: Number, min: 20, max: 400, default: null },
    goal: { type: String, enum: ['muscle', 'fat', 'maintain', 'strength', null], default: null },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced', null], default: null },
    weeklyDays: { type: Number, min: 1, max: 7, default: null, validate: { validator: (v) => v == null || Number.isInteger(v), message: 'Los días por semana deben ser un número entero.' } }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
