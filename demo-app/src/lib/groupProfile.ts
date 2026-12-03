import { doc, getDoc } from 'firebase/firestore';
import { firestore } from './firebase';
import { connectGroupForMentorHelp } from './mentorSupport';

export type GroupProfileData = {
  id: string;
  groupName: string;
  leaderName: string;
  memberNames: string[];
};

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

  const data = snapshot.data();
  if (
    typeof data.groupName !== 'string' ||
    typeof data.leaderName !== 'string' ||
    !Array.isArray(data.memberNames) ||
    !data.memberNames.every((name: unknown) => typeof name === 'string')
  ) {
    throw new Error('El registro del grupo no contiene datos de perfil válidos.');
  }

  return {
    id: snapshot.id,
    groupName: data.groupName,
    leaderName: data.leaderName,
    memberNames: data.memberNames,
  };
}
