import { doc, getDoc, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { auth, firestore } from './firebase';
import { connectGroupForMentorHelp } from './mentorSupport';

export type GroupReviewStatus = 'pending' | 'verified' | 'rejected';

export type GroupProfileData = {
  id: string;
  status: GroupReviewStatus;
  groupName: string | null;
  leaderName: string | null;
  memberNames: string[];
};

export async function getLinkedGroupId(): Promise<string | null> {
  const user = auth?.currentUser;
  if (user === null || user === undefined || user.isAnonymous || firestore === null) {
    return null;
  }

  const accessSnapshot = await getDoc(doc(firestore, 'groupAccess', user.uid));
  if (!accessSnapshot.exists()) return null;

  const groupId = accessSnapshot.data().groupId;
  if (typeof groupId !== 'string') {
    throw new Error('La vinculación de la cuenta no contiene un ID de grupo válido.');
  }
  return groupId;
}

export async function loadGroupProfile(groupId: string): Promise<GroupProfileData> {
  const cleanGroupId = groupId.trim();
  if (!cleanGroupId) throw new Error('Escribe el identificador de tu grupo.');
  if (firestore === null) {
    throw new Error('Conecta Firebase para consultar un perfil grupal guardado.');
  }

  await connectGroupForMentorHelp(cleanGroupId);
  const snapshot = await getDoc(doc(firestore, 'groups', cleanGroupId));
  if (!snapshot.exists()) {
    throw new Error('No existe un grupo registrado con ese identificador.');
  }

  return parseGroupProfile(snapshot.id, snapshot.data());
}

export function watchGroupProfile(
  groupId: string,
  onProfile: (profile: GroupProfileData) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  if (firestore === null) {
    throw new Error('Conecta Firebase para consultar un perfil grupal guardado.');
  }
  return onSnapshot(
    doc(firestore, 'groups', groupId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onError(new Error('No existe un grupo registrado con ese identificador.'));
        return;
      }
      try {
        onProfile(parseGroupProfile(snapshot.id, snapshot.data()));
      } catch (error) {
        onError(error instanceof Error ? error : new Error('El perfil grupal no es válido.'));
      }
    },
    onError,
  );
}

function parseGroupProfile(id: string, data: Record<string, unknown>): GroupProfileData {
  let status: GroupReviewStatus;
  if (data.status === undefined) {
    status = 'pending';
  } else if (data.status === 'pending' || data.status === 'verified' || data.status === 'rejected') {
    status = data.status;
  } else {
    throw new Error('El registro del grupo tiene un estado de revisión desconocido.');
  }
  if (status === 'rejected') {
    return { id, status, groupName: null, leaderName: null, memberNames: [] };
  }

  if (
    typeof data.groupName !== 'string' ||
    typeof data.leaderName !== 'string' ||
    !Array.isArray(data.memberNames) ||
    !data.memberNames.every((name: unknown) => typeof name === 'string')
  ) {
    throw new Error('El registro del grupo no contiene datos de perfil válidos.');
  }

  return {
    id,
    status,
    groupName: data.groupName,
    leaderName: data.leaderName,
    memberNames: data.memberNames,
  };
}
