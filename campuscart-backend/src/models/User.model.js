// src/models/User.model.js

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      minlength: [2,  'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,   // creates a MongoDB unique index
      lowercase: true,   // always store email in lowercase
      trim:      true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },

    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      // select: false means password is NEVER returned in queries
      // unless you explicitly write .select('+password')
      select:    false,
    },

    role: {
      type:    String,
      enum:    ['user', 'admin'],
      default: 'user',
    },

    college: {
      type:  String,
      trim:  true,
      default: '',
    },

    phone: {
      type:  String,
      trim:  true,
      default: '',
    },

    avatar: {
      type:    String,
      default: '', // Cloudinary URL stored here
    },// Add this field to the userSchema in User.model.js

// ADD THIS NEW FIELD:
avatarPublicId: {
  type:    String,
  default: '', // stores the Cloudinary public_id for deletion later
},

    // Used for password reset via email link
    resetPasswordToken:   String,
    resetPasswordExpires: Date,

    isActive: {
      type:    Boolean,
      default: true, // admin can deactivate users
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// ─── Pre-save hook: hash password before saving ───────────────────────────────
// This hook fires every time a User document is saved.
// We only re-hash if the password field was actually changed —
// otherwise every profile update would re-hash the existing hash.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// ─── Instance method: compare plain password to hashed password ───────────────
// We add this directly to the schema so every User document
// has access to it: user.comparePassword(candidatePassword)
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;