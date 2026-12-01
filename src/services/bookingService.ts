import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  Timestamp,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export interface BookingData {
  id?: string;
  guest: string;
  email: string;
  phone: string;
  package: string;
  date: string;
  status: "Pending" | "Confirmed" | "Cancelled";
  amount: number;
  guests: number;
  specialRequests?: string;
  createdAt?: Timestamp;
}

export const addBooking = async (booking: Omit<BookingData, "id">) => {
  try {
    const docRef = await addDoc(collection(db, "bookings"), {
      ...booking,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (e) {
    console.error("Error adding document: ", e);
    throw e;
  }
};

export const getBookings = async (): Promise<BookingData[]> => {
  try {
    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as BookingData[];
  } catch (e) {
    console.error("Error getting documents: ", e);
    throw e;
  }
};

export const subscribeToBookings = (
  callback: (bookings: BookingData[]) => void,
) => {
  const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (querySnapshot) => {
    const bookings = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as BookingData[];
    callback(bookings);
  });
};

export const updateBookingStatus = async (
  id: string,
  status: "Pending" | "Confirmed" | "Cancelled",
) => {
  try {
    const bookingRef = doc(db, "bookings", id);
    await updateDoc(bookingRef, { status });
  } catch (e) {
    console.error("Error updating document: ", e);
    throw e;
  }
};
