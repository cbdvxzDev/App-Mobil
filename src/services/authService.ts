import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase/firebase";
import { createUserProfile } from "../firebase/fireStoreService";

export const signUp = async (
  email: string,
  password: string,
  name: string
) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);

  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: name });
  }

  // Crea el perfil en Firestore al mismo tiempo
  const [firstName, ...rest] = name.trim().split(" ");
  await createUserProfile(cred.user.uid, {
    email,
    firstName: firstName ?? "",
    lastName: rest.join(" "),
  });
};

export const signIn = async (email: string, password: string) => {
  await signInWithEmailAndPassword(auth, email, password);
};

export const logout = async () => {
  await signOut(auth);
};