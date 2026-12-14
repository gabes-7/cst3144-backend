const express = require("express")
const cors = require("cors")
const app = express();
app.use(function (request, response, next) {
    console.log(request.method, request.path);
    next();
});
app.use(cors({
    origin: ["http://127.0.0.1:5500", "https://gabes-7.github.io"]
}))
app.use(express.json())
app.use("/images", express.static(require("node:path").join(__dirname, "images")));
const port = process.env.PORT || 3000;
app.get("/lessons", async function(request, response){
    try{
        const database = client.db("afterSchoolStudio");
        const lessons = await database.collection("lesson").find({}).toArray();
        response.json(lessons);
    } catch (error) {
        response.status(500).json({ error: "Could noot load lessons"});
    }
});
app.post("/orders", async function (request, response) {
    try {
        const { name, phone, lessons } = request.body ?? {};
        if (!name || !phone || !Array.isArray(lessons) || lessons.length === 0) {
            return response.status(400).json({
                error: "Provide a name, phone and at least one lesson"
            });
        }
        const database = client.db("afterSchoolStudio")
        const result = await database.collection("order").insertOne({ name, phone, lessons })
        response.status(201).json({ orderId: result.insertedId})
    } catch (error) {
        response.status(500).json({ error: "Could not save order"})
    }
})
app.put("/lessons/:id", async function (request,response){
    try{
        const database = client.db("afterSchoolStudio")
        const id = Number(request.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return response.status(400).json({ error: "Provide a valid lesson ID"});
        }
        const query = { id };
        const changes = request.body ?? {}
        const editableFields = ["topic", "location", "price", "space", "image", "imageAlt"]
        const fields = Object.keys(changes)
        if (fields.length === 0 || fields.some(field => !editableFields.includes(field))) {
            return response.status(400).json({ error: "Provide a valid lesson field"})
        }
        const updates = { $set: changes }
        const result = await database.collection("lesson").updateOne(query, updates)
        if (result.matchedCount === 0) {
            return response.status(404).json({ error: "Lesson not found"})
        }
        response.json({ message: "Lesson updated"})
    } catch (error){
        response.status(500).json({ error: "Could not update lesson"})
    }
})
require("dotenv").config({ path: "./config.env"});
const { MongoClient } = require("mongodb");
const { error } = require("node:console");
const client = new MongoClient(process.env.MONGODB_URI)
async function startServer() {
    try {
        await client.connect();
        console.log("Connected to MongoDB Atlas");
        app.listen(port, function() {
            console.log("Server listening on port" + port);
        });
    } catch (error){
        console.error("Could not connect to Atlas", error.message);
    }
}
startServer();