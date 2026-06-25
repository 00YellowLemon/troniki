import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAfkhpVXUi2uaT8inicMI644K6aiLoGqDQ",
  authDomain: "shopy-6065e.firebaseapp.com",
  projectId: "shopy-6065e",
  storageBucket: "shopy-6065e.firebasestorage.app",
  messagingSenderId: "596279535344",
  appId: "1:596279535344:web:fa1d5c8f3d3fcf6b988435",
  measurementId: "G-N3XDD1CYB8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function run() {
  console.log("--- Test 1: Fetching all products (unfiltered) ---");
  try {
    const querySnapshot = await getDocs(collection(db, "products"));
    console.log(`Success! Found ${querySnapshot.size} products.`);
    querySnapshot.forEach((doc) => {
      console.log(`- ID: ${doc.id}, Name/Title: ${doc.data().name || doc.data().title}, App: ${doc.data().app}`);
    });
  } catch (err) {
    console.error("Test 1 failed:", err);
  }

  console.log("\n--- Test 2: Fetching filtered products (app == 'ifon') ---");
  try {
    const q = query(collection(db, "products"), where("app", "==", "ifon"));
    const querySnapshot = await getDocs(q);
    console.log(`Success! Found ${querySnapshot.size} filtered products.`);
    querySnapshot.forEach((doc) => {
      console.log(`- ID: ${doc.id}, Name/Title: ${doc.data().name || doc.data().title}, App: ${doc.data().app}`);
    });
  } catch (err) {
    console.error("Test 2 failed:", err);
  }
}

run();
