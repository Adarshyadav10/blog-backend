import { PutCommand } from "@aws-sdk/lib-dynamodb";
import dynamoClient from "../config/aws.js";
import { v4 as uuidv4 } from "uuid";

async function addNewBlog({ title, categoryId, categoryName, description, thumbnail, userId, userName }) {
  const newBlog = {
    id: uuidv4(),
    title,
    categoryId,
    categoryName,
    description,
    thumbnail,
    userId,
    userName,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const params = {
    TableName: "Blogs",
    Item: newBlog,
  };

  await dynamoClient.send(new PutCommand(params));
  return newBlog;
}
export default addNewBlog;