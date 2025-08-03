import categoryModel from "../modles/categoryModel.js";

class CategoryController {
  static getAllCategories = async (req, res) => {
    try {
      const fetchAllCategories = await categoryModel.find();
      return res.status(200).json({ categories: fetchAllCategories });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
    
  };

  static addNewCategory = async (req, res) => {
    //console.log("Headers:", req.headers);
   // console.log("Body:", req.body);

    const { name } = req.body;
    console.log("Name received:", name);
    console.log("Type of name:", typeof name);



    if (typeof name !== 'string' || name.trim() === "") {
      return res.status(400).json({ message: "Category name is required" });
    }

    try {
      const newCategory = new categoryModel({ name: name.trim() });

      const saveCategory = await newCategory.save();
      return res.status(201).json({ message: "Success", data: saveCategory });
    } catch (error) {
      console.error("💥 Category creation error:", error); // Log full error

      // Handle duplicate key error
      if (error.code === 11000) {
        return res.status(400).json({ message: "Category already exists" });
      }

      return res.status(500).json({ message: error.message });
    }
  };
}

export default CategoryController; 
