import { collection, doc, runTransaction, serverTimestamp } from 'firebase/firestore';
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

  const user = auth.currentUser;
  if (user === null || user.isAnonymous) {
    throw new Error('Inicia sesión con una cuenta de participante antes de registrar un grupo.');
  }

  const registration = doc(collection(firestore, 'groups'));
  const groupAccess = doc(firestore, 'groupAccess', user.uid);
  await runTransaction(firestore, async (transaction) => {
    const accessSnapshot = await transaction.get(groupAccess);
    if (accessSnapshot.exists()) {
      throw new Error('Esta cuenta ya está vinculada a un grupo.');
    }

    transaction.set(registration, {
      ...input,
      ownerUid: user.uid,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    transaction.set(groupAccess, {
      groupId: registration.id,
      createdAt: serverTimestamp(),
    });
  });

  return {
    groupId: registration.id,
    persisted: true,
    groupName: input.groupName,
  };
}
