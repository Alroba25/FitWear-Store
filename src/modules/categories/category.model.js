const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      validate: {
        validator(value) {
          if (!value) {
            return true;
          }
          return !this._id || value.toString() !== this._id.toString();
        },
        message: 'A category cannot be its own parent',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.index({ parentCategory: 1, sortOrder: 1 });
categorySchema.index({ isActive: 1, parentCategory: 1 });

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
