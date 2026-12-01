import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export interface GuestData {
  id?: string;
  name: string;
  email: string;
  phone: string;
  totalBookings: number;
  status: "Active" | "Inactive" | "VIP";
  notes?: string;
  createdAt?: Timestamp;
}

export const addGuest = async (guest: Omit<GuestData, "id">) => {
  try {
    const docRef = await addDoc(collection(db, "guests"), {
      ...guest,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (e) {
    console.error("Error adding guest: ", e);
    throw e;
  }
};

export const subscribeToGuests = (callback: (guests: GuestData[]) => void) => {
  const q = query(collection(db, "guests"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (querySnapshot) => {
    const guests = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as GuestData[];
    callback(guests);
  });
};

export const getGuests = async () => {
  try {
    const q = query(collection(db, "guests"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as GuestData[];
  } catch (e) {
    console.error("Error getting guests: ", e);
    throw e;
  }
};

export const updateGuest = async (id: string, guest: Partial<GuestData>) => {
  try {
    const guestRef = doc(db, "guests", id);
    await updateDoc(guestRef, guest);
  } catch (e) {
    console.error("Error updating guest: ", e);
    throw e;
  }
};

export const deleteGuest = async (id: string) => {
  try {
    const guestRef = doc(db, "guests", id);
    await deleteDoc(guestRef);
  } catch (e) {
    console.error("Error deleting guest: ", e);
    throw e;
  }
};
