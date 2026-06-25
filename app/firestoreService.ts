import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  updateDoc,
  query,
  where
} from "firebase/firestore";
import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from "firebase/storage";
import { db, storage } from "./firebase";
import { PRODUCTS, Product } from "./products";

const PRODUCTS_COLLECTION = "products";

/**
 * Seed initial products to Firestore if collection is empty
 */
async function seedProductsIfEmpty(fetchedDocs: any[]) {
  if (fetchedDocs.length > 0) return;

  console.log("Firestore products collection is empty. Seeding initial products...");
  try {
    for (const product of PRODUCTS) {
      const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
      await setDoc(docRef, { ...product, app: "ifon" });
    }
    console.log("Seeding completed successfully.");
  } catch (error) {
    console.error("Error seeding initial products to Firestore:", error);
  }
}

/**
 * Fetch all products from Firestore, seeding them first if empty.
 */
export async function getProductsFromFirestore(): Promise<Product[]> {
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION), where("app", "==", "ifon"));
    const querySnapshot = await getDocs(q);
    const products: Product[] = [];
    
    querySnapshot.forEach((doc) => {
      products.push({ id: doc.id, ...doc.data() } as Product);
    });

    if (products.length === 0) {
      await seedProductsIfEmpty(products);
      // Fetch again after seeding
      const reSnapshot = await getDocs(q);
      const seededProducts: Product[] = [];
      reSnapshot.forEach((doc) => {
        seededProducts.push({ id: doc.id, ...doc.data() } as Product);
      });

      if (seededProducts.length === 0) {
        console.warn("Seeding failed or database is empty. Falling back to static products.");
        return PRODUCTS;
      }
      return seededProducts;
    }

    return products;
  } catch (error) {
    console.error("Error fetching products from Firestore, falling back to static list:", error);
    // Return static fallback so page doesn't crash if Firestore is offline or restricted
    return PRODUCTS;
  }
}

/**
 * Add a new product to Firestore.
 */
export async function addProductInFirestore(product: Product): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
  await setDoc(docRef, { ...product, app: "ifon" });
}

/**
 * Update an existing product in Firestore.
 */
export async function updateProductInFirestore(id: string, productData: Partial<Product>): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  await updateDoc(docRef, productData as any);
}

/**
 * Delete a product from Firestore.
 */
export async function deleteProductFromFirestore(id: string): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  await deleteDoc(docRef);
}

/**
 * Upload an image file to Firebase Storage.
 * Falls back to throwing error to let calling function know it should prompt fallback.
 */
export async function uploadProductImageFile(productId: string, colorName: string, file: File): Promise<string> {
  // Clean paths for Storage paths
  const cleanColor = colorName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  const cleanFileName = file.name.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "_");
  const storageRef = ref(storage, `products/${productId}/${cleanColor}/${cleanFileName}`);
  
  const uploadResult = await uploadBytes(storageRef, file);
  const downloadUrl = await getDownloadURL(uploadResult.ref);
  return downloadUrl;
}
