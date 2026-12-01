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

let memoryBookings: BookingData[] = [];
const bookingListeners = new Set<(bookings: BookingData[]) => void>();

const notifyBookingListeners = () => {
  const snapshot = [...memoryBookings];
  bookingListeners.forEach((cb) => cb(snapshot));
};

export const addBooking = async (booking: Omit<BookingData, "id">) => {
  if (!db) {
    const id = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newBooking: BookingData = {
      id,
      ...booking,
      createdAt: Timestamp.now(),
    };
    memoryBookings = [newBooking, ...memoryBookings];
    notifyBookingListeners();
    return id;
  }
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
  if (!db) {
    return [...memoryBookings];
  }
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
  if (!db) {
    bookingListeners.add(callback);
    callback([...memoryBookings]);
    return () => {
      bookingListeners.delete(callback);
    };
  }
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
  if (!db) {
    memoryBookings = memoryBookings.map((b) =>
      b.id === id ? { ...b, status } : b,
    );
    notifyBookingListeners();
    return;
  }
  try {
    const bookingRef = doc(db, "bookings", id);
    await updateDoc(bookingRef, { status });
  } catch (e) {
    console.error("Error updating document: ", e);
    throw e;
  }
};
