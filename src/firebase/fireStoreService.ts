import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  increment,
  deleteDoc,
  where,
  FieldValue,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface UserProfile {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type CallCategory = "Spam" | "Seguro" | "Sospechoso" | "Bloqueado";

export interface CallRecord {
  id?: string;
  phoneNumber: string;
  category: CallCategory;
  date: Timestamp;
  durationSeconds: number;
  aiScore: number;
  syntheticVoiceScore: number;
  isPremiumFeature: boolean;
  notes?: string;
}

export interface UserStats {
  analyzed: number;
  blocked: number;
  deepfakes: number;
  safe: number;
  updatedAt: Timestamp | null;
}

export interface BlockedNumber {
  id?: string;
  phoneNumber: string;
  reason: string;
  createdAt: Timestamp | null;
}

// Tipo seguro para updateDoc
type UpdateData = {
  [key: string]: FieldValue | string | number | boolean | null | undefined;
};

// ─── Usuarios ─────────────────────────────────────────────────────────────────

/** Crea el perfil en Firestore al registrarse. Si ya existe, no lo pisa. */
export async function createUserProfile(
  uid: string,
  data: Partial<UserProfile>
): Promise<void> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;

  await setDoc(ref, {
    uid,
    firstName: data.firstName ?? "",
    lastName: data.lastName ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    avatarUrl: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Crea el doc de stats vacío
  await setDoc(doc(db, "users", uid, "meta", "stats"), {
    analyzed: 0,
    blocked: 0,
    deepfakes: 0,
    safe: 0,
    updatedAt: serverTimestamp(),
  });
}

/** Obtiene el perfil del usuario una sola vez. */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

/** Actualiza campos del perfil (merge parcial). */
export async function updateUserProfile(
  uid: string,
  data: Partial<Omit<UserProfile, "uid" | "createdAt">>
): Promise<void> {
  const updates: UpdateData = { updatedAt: serverTimestamp() };
  if (data.firstName !== undefined) updates.firstName = data.firstName;
  if (data.lastName !== undefined) updates.lastName = data.lastName;
  if (data.email !== undefined) updates.email = data.email;
  if (data.phone !== undefined) updates.phone = data.phone;
  if (data.avatarUrl !== undefined) updates.avatarUrl = data.avatarUrl;

  await updateDoc(doc(db, "users", uid), updates);
}

/** Suscripción en tiempo real al perfil. Devuelve la función para cancelar. */
export function subscribeToUserProfile(
  uid: string,
  callback: (profile: UserProfile | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, "users", uid), (snap) => {
    callback(snap.exists() ? (snap.data() as UserProfile) : null);
  });
}

// ─── Llamadas ─────────────────────────────────────────────────────────────────

/** Guarda una llamada analizada y actualiza los contadores de stats. */
export async function saveCall(
  uid: string,
  call: Omit<CallRecord, "id">
): Promise<string> {
  const callsRef = collection(db, "users", uid, "calls");
  const docRef = await addDoc(callsRef, call);

  // Actualiza contadores atómicamente con tipo seguro
  const statsRef = doc(db, "users", uid, "meta", "stats");
  const updates: UpdateData = {
    analyzed: increment(1),
    updatedAt: serverTimestamp(),
  };
  if (call.category === "Bloqueado") updates.blocked = increment(1);
  if (call.category === "Seguro") updates.safe = increment(1);
  if (call.syntheticVoiceScore > 0.5) updates.deepfakes = increment(1);

  await updateDoc(statsRef, updates).catch(() =>
    setDoc(statsRef, {
      analyzed: 1,
      blocked: call.category === "Bloqueado" ? 1 : 0,
      safe: call.category === "Seguro" ? 1 : 0,
      deepfakes: call.syntheticVoiceScore > 0.5 ? 1 : 0,
      updatedAt: serverTimestamp(),
    })
  );

  return docRef.id;
}

/** Obtiene las últimas N llamadas del usuario. */
export async function getRecentCalls(
  uid: string,
  limitCount = 50
): Promise<CallRecord[]> {
  const q = query(
    collection(db, "users", uid, "calls"),
    orderBy("date", "desc"),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as CallRecord));
}

/** Filtra llamadas por categoría. */
export async function getCallsByCategory(
  uid: string,
  category: CallCategory,
  limitCount = 30
): Promise<CallRecord[]> {
  const q = query(
    collection(db, "users", uid, "calls"),
    where("category", "==", category),
    orderBy("date", "desc"),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as CallRecord));
}

/** Suscripción en tiempo real a las últimas llamadas. */
export function subscribeToRecentCalls(
  uid: string,
  callback: (calls: CallRecord[]) => void,
  limitCount = 20
): Unsubscribe {
  const q = query(
    collection(db, "users", uid, "calls"),
    orderBy("date", "desc"),
    limit(limitCount)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as CallRecord)));
  });
}

// ─── Stats ────────────────────────────────────────────────────────────────────

/** Lee los contadores de stats del usuario. */
export async function getUserStats(uid: string): Promise<UserStats | null> {
  const snap = await getDoc(doc(db, "users", uid, "meta", "stats"));
  if (!snap.exists()) return null;
  return snap.data() as UserStats;
}

/** Suscripción en tiempo real a los stats. */
export function subscribeToStats(
  uid: string,
  callback: (stats: UserStats | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, "users", uid, "meta", "stats"), (snap) => {
    callback(snap.exists() ? (snap.data() as UserStats) : null);
  });
}

// ─── Números bloqueados ───────────────────────────────────────────────────────

/** Agrega un número a la lista de bloqueados del usuario. */
export async function blockNumber(
  uid: string,
  phoneNumber: string,
  reason = "Bloqueado manualmente"
): Promise<string> {
  const ref = collection(db, "users", uid, "blocks");
  const docRef = await addDoc(ref, {
    phoneNumber,
    reason,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/** Obtiene todos los números bloqueados. */
export async function getBlockedNumbers(uid: string): Promise<BlockedNumber[]> {
  const snap = await getDocs(
    query(collection(db, "users", uid, "blocks"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as BlockedNumber));
}

/** Desbloquea un número. */
export async function unblockNumber(
  uid: string,
  blockId: string
): Promise<void> {
  await deleteDoc(doc(db, "users", uid, "blocks", blockId));
}