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
    }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
