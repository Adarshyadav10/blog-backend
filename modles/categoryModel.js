import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      unique: true,
      minlength: [1, "Category name must not be empty"]
    }
  });
  


const categoryModel = mongoose.model("Category", categorySchema)
export default categoryModel;