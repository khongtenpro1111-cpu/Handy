import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDocs,
  getFirestore,
  onSnapshot,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export { app, db };

function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export async function upsertDocument<T extends { id: string }>(
  collectionName: string,
  item: T
): Promise<void> {
  if (!db) return;
  try {
    await setDoc(doc(db, collectionName, item.id), stripUndefined(item), { merge: true });
  } catch (err) {
    console.warn(`[Handy Firebase] Không thể đồng bộ ${collectionName}/${item.id}:`, err);
  }
}

export async function deleteDocument(collectionName: string, id: string): Promise<void> {
  if (!db) return;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (err) {
    console.warn(`[Handy Firebase] Không thể xóa ${collectionName}/${id}:`, err);
  }
}

export async function seedCollectionIfEmpty<T extends { id: string }>(
  collectionName: string,
  initialItems: T[]
): Promise<void> {
  if (!db) return;
  try {
    const snap = await getDocs(collection(db, collectionName));
    if (snap.empty) {
      await Promise.all(
        initialItems.map((item) =>
          setDoc(doc(db!, collectionName, item.id), stripUndefined(item), { merge: true })
        )
      );
    }
  } catch (err) {
    console.warn(`[Handy Firebase] Bỏ qua khởi tạo ${collectionName}:`, err);
  }
}

export function subscribeCollection<T extends { id: string }>(
  collectionName: string,
  onData: (items: T[]) => void
): Unsubscribe {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      if (snapshot.empty) return;
      const list = snapshot.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
      onData(list);
    },
    (err) => {
      console.warn(`[Handy Firebase] Lỗi lắng nghe ${collectionName}:`, err);
    }
  );
}

export async function upsertUserProfile(
  userId: string,
  profile: { name: string; email: string; avatar?: string }
): Promise<void> {
  if (!db) return;
  try {
    await setDoc(doc(db, 'userProfiles', userId), stripUndefined(profile), { merge: true });
  } catch (err) {
    console.warn(`[Handy Firebase] Không thể lưu hồ sơ ${userId}:`, err);
  }
}

export function subscribeUserProfile(
  userId: string,
  onData: (profile: { name?: string; email?: string; avatar?: string }) => void
): Unsubscribe {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, 'userProfiles', userId),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as { name?: string; email?: string; avatar?: string });
      }
    },
    (err) => {
      console.warn(`[Handy Firebase] Lỗi đồng bộ hồ sơ ${userId}:`, err);
    }
  );
}
