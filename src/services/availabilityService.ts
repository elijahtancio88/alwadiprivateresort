import { doc, setDoc, onSnapshot, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

const AVAILABILITY_DOC_ID = "calendar_status";

export const updateAvailability = async (
  dateStatus: Record<string, string>,
) => {
  const docRef = doc(db, "availability", AVAILABILITY_DOC_ID);
  await setDoc(docRef, { dates: dateStatus });
};

export const subscribeToAvailability = (
  callback: (data: Record<string, string>) => void,
) => {
  const docRef = doc(db, "availability", AVAILABILITY_DOC_ID);

  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data().dates || {});
    } else {
      callback({});
    }
  });
};

export const getAvailability = async (): Promise<Record<string, string>> => {
  const docRef = doc(db, "availability", AVAILABILITY_DOC_ID);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data().dates || {};
  }
  return {};
};
