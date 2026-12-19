import { ddb } from "../config/dynamodb.js";
import { PutCommand, UpdateCommand, QueryCommand, GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const TABLE = "Notes";

export async function createNote(userId, data) {
  const now = new Date().toISOString();

  const note = {
    userId,
    noteId: data.noteId || randomUUID(),
    title: data.title,
    content: data.content,
    summary: data.summary || null,
    type: data.type,
    attachment: data.attachment || null,
    embeddingId: null,
    metadata: data.metadata || {},
    createdAt: now,
    updatedAt: now,
  };

  await ddb.send(
    new PutCommand({
      TableName: TABLE,
      Item: note,
    })
  );

  return note;
}


export async function updateNote(userId, noteId, { title, content, summary }) {
  const result = await ddb.send(new UpdateCommand({
    TableName: TABLE,
    Key: { userId, noteId },
    ConditionExpression: "attribute_exists(noteId)",
    UpdateExpression: "SET #title = :title, #content = :content, #summary = :summary, updatedAt = :now",
    ExpressionAttributeNames: { "#title": "title", "#content": "content", "#summary": "summary" },
    ExpressionAttributeValues: {
      ":title": title, ":content": content, ":summary": summary || null, ":now": new Date().toISOString(),
    },
    ReturnValues: "ALL_NEW",
  }));
  return result.Attributes;
}

export async function getAllNotes(userId) {
  const result = await ddb.send(
    new QueryCommand({
      TableName: TABLE,
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: {
        ":uid": userId,
      },
    })
  );

  return result.Items || [];
}

export async function getNoteById(userId, noteId) {
  const result = await ddb.send(
    new GetCommand({
      TableName: TABLE,
      Key: { userId, noteId },
    })
  );

  return result.Item;
}

export async function deleteNote(userId, noteId) {
  await ddb.send(
    new DeleteCommand({
      TableName: TABLE,
      Key: { userId, noteId },
    })
  );
}
