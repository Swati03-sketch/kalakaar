const { db } = require("./firebase");

async function testFirebase() {
  try {
    await db.collection("system").doc("connection-test").set({
      message: "Kalakaar Firebase connected successfully",
      createdAt: new Date(),
    });

    console.log("Firebase Firestore connected successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Firebase connection failed:", error.message);
    process.exit(1);
  }
}

testFirebase();