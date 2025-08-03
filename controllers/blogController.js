import docClient from "../config/aws.js";
import { PutCommand, GetCommand, QueryCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { v4 as uuidv4 } from "uuid";

const TABLE_NAME = "BlogPosts";

class BlogController {
  static async getAllBlogs(req, res) {
    try {
      const params = {
        TableName: TABLE_NAME,
        IndexName: "userId-index",
        KeyConditionExpression: "userId = :uid",
        ExpressionAttributeValues: {
          ":uid": String(req.user._id),
        },
      };

      const data = await docClient.send(new QueryCommand(params));
      return res.status(200).json(data.Items);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  static async addNewBlog(req, res) {
    console.log("🧾 req.body:", req.body);      // should contain title, category, description
  console.log("🖼️ req.file:", req.file);      // should contain location (S3 URL)

    const { title, category, description } = req.body;

    try {
      if (title && category && description && req.file) {
        const newBlog = {
          id: uuidv4(),
          title,
          category,
          description,
          thumbnail: req.file.location, // or req.file.path if local
          userId: req.user._id.toString(),
          createdAt: new Date().toISOString(),
        };

        const params = {
          TableName: TABLE_NAME,
          Item: newBlog,
        };

        await docClient.send(new PutCommand(params));
        return res.status(201).json({ message: "Blog added successfully", data: newBlog });
      } else {
        return res.status(400).json({ message: "Please provide all fields" });
      }
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  static async getSingleBlog(req, res) {
    const { id } = req.params;

    try {
      if (id) {
        const params = {
          TableName: TABLE_NAME,
          Key: { id },
        };

        const data = await docClient.send(new GetCommand(params));
        if (!data.Item) return res.status(404).json({ message: "Blog not found" });

        return res.status(200).json(data.Item);
      } else {
        return res.status(400).json({ message: "Please provide blog id" });
      }
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  static async deleteBlog(req, res) {
    const blogId = req.params.id;

    try {
      const getParams = {
        TableName: TABLE_NAME,
        Key: { id: blogId },
      };

      const data = await docClient.send(new GetCommand(getParams));
      const blog = data.Item;

      if (!blog || blog.userId !== req.user._id)
        return res.status(404).json({ message: "Blog not found or unauthorized" });

      const deleteParams = {
        TableName: TABLE_NAME,
        Key: { id: blogId },
      };

      await docClient.send(new DeleteCommand(deleteParams));
      return res.status(200).json({ message: "Blog deleted successfully" });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
}

export default BlogController;
