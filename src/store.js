const { MongoClient, ObjectId } = require("mongodb");

function toNote(doc) {
  return { id: String(doc._id), text: doc.text, createdAt: doc.createdAt };
}

// Notes stored in MongoDB. Used by the real server.
async function createMongoStore(url) {
  const client = new MongoClient(url);
  await client.connect();
  const notes = client.db().collection("notes");

  return {
    async list() {
      const docs = await notes.find().sort({ createdAt: -1 }).toArray();
      return docs.map(toNote);
    },
    async add(text) {
      const doc = { text, createdAt: new Date() };
      const result = await notes.insertOne(doc);
      return toNote({ ...doc, _id: result.insertedId });
    },
    async remove(id) {
      if (!ObjectId.isValid(id)) return false;
      const result = await notes.deleteOne({ _id: new ObjectId(id) });
      return result.deletedCount === 1;
    },
    async ping() {
      await client.db().command({ ping: 1 });
    },
    async close() {
      await client.close();
    },
  };
}

// Notes kept in memory. Used by the tests so they don't need a database.
function createMemoryStore() {
  let nextId = 1;
  let notes = [];

  return {
    async list() {
      return [...notes].reverse();
    },
    async add(text) {
      const note = { id: String(nextId++), text, createdAt: new Date() };
      notes.push(note);
      return note;
    },
    async remove(id) {
      const before = notes.length;
      notes = notes.filter((n) => n.id !== id);
      return notes.length < before;
    },
    async ping() {},
    async close() {},
  };
}

module.exports = { createMongoStore, createMemoryStore };
