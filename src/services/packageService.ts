import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export interface PackageData {
  id?: string;
  name: string;
  description: string;
  price: number;
  priceDisplay: string;
  features: string[];
  isPopular?: boolean;
  type: "overnight" | "daytour";
  order: number;
}

const COLLECTION_NAME = "packages";

export const getPackages = async (): Promise<PackageData[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const packages: PackageData[] = [];
    querySnapshot.forEach((doc) => {
      packages.push({ id: doc.id, ...doc.data() } as PackageData);
    });
    return packages.sort((a, b) => a.order - b.order);
  } catch (error) {
    console.error("Error getting packages:", error);
    throw error;
  }
};

export const subscribeToPackages = (
  callback: (packages: PackageData[]) => void,
) => {
  const q = query(collection(db, COLLECTION_NAME), orderBy("order"));
  return onSnapshot(
    q,
    (snapshot) => {
      const packages: PackageData[] = [];
      snapshot.forEach((doc) => {
        packages.push({ id: doc.id, ...doc.data() } as PackageData);
      });
      callback(packages);
    },
    (error) => {
      console.error("Error subscribing to packages:", error);
    },
  );
};

export const updatePackage = async (id: string, data: Partial<PackageData>) => {
  try {
    const packageRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(packageRef, data);
  } catch (error) {
    console.error("Error updating package:", error);
    throw error;
  }
};

export const addPackage = async (data: Omit<PackageData, "id">) => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), data);
    return docRef.id;
  } catch (error) {
    console.error("Error adding package:", error);
    throw error;
  }
};

export const deletePackage = async (id: string) => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error) {
    console.error("Error deleting package:", error);
    throw error;
  }
};

export const seedDefaultPackages = async () => {
  const defaultPackages: Omit<PackageData, "id">[] = [
    {
      name: "Overnight Package A",
      description: "Perfect for small groups",
      price: 8000,
      priceDisplay: "PHP 8,000",
      features: [
        "22 Hours Stay",
        "Up to 15 Guests",
        "Pool Access",
        "1 Aircon Room",
        "Kitchen Access",
      ],
      type: "overnight",
      order: 1,
    },
    {
      name: "Overnight Package B",
      description: "Ideal for larger families",
      price: 10000,
      priceDisplay: "PHP 10,000",
      features: [
        "22 Hours Stay",
        "Up to 25 Guests",
        "Pool Access",
        "2 Aircon Rooms",
        "Full Kitchen Access",
      ],
      isPopular: true,
      type: "overnight",
      order: 2,
    },
    {
      name: "Day Tour A",
      description: "No Bungalow",
      price: 3500,
      priceDisplay: "PHP 3,500",
      features: [
        "8 AM - 5 PM",
        "Up to 15 Guests",
        "Pool Access",
        "Open Cottages",
        "BBQ Grill",
      ],
      type: "daytour",
      order: 3,
    },
    {
      name: "Day Tour B",
      description: "With Bungalow",
      price: 5000,
      priceDisplay: "PHP 5,000",
      features: [
        "8 AM - 5 PM",
        "Up to 20 Guests",
        "Pool Access",
        "1 Aircon Room",
        "BBQ Grill",
      ],
      type: "daytour",
      order: 4,
    },
  ];

  for (const pkg of defaultPackages) {
    await addPackage(pkg);
  }
};
