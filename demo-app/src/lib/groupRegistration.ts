import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { auth, firebaseConfigured, firestore } from './firebase';

export type GroupRegistrationInput = {
  groupName: string;
  leaderName: string;
  memberNames: string[];
};

export type GroupRegistrationReceipt = {
  groupId: string;
  persisted: boolean;
  groupName: string;
};

export async function registerGroup(
  input: GroupRegistrationInput,
): Promise<GroupRegistrationReceipt> {
  if (!firebaseConfigured || firestore === null || auth === null) {
    const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
    return {
      groupId: `DEMO-${suffix}`,
      persisted: false,
      groupName: input.groupName,
    };
  }

  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const registration = await addDoc(collection(firestore, 'groups'), {
    ...input,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  });

  return {
    groupId: registration.id,
    persisted: true,
    groupName: input.groupName,
  };
}
