import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { FirestoreUserProfile, UserProgress, UserRole } from '../types/curriculum';
import { emptyProgress } from '../utils/storage';

export const ADMIN_EMAILS = new Set(['starzizi909@gmail.com', 'omykajzere25@gmail.com']);

function sanitizeStr(value: string, maxLen: number, fallback: string): string {
  const cleaned = value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

function toStringKeyRecord<T>(rec: Record<number, T>): Record<string, T> {
  const out: Record<string, T> = {};
  Object.entries(rec).forEach(([k, v]) => {
    out[String(k)] = v;
  });
  return out;
}

function toNumberKeyRecord<T>(rec: unknown): Record<number, T> {
  const out: Record<number, T> = {};
  if (!rec || typeof rec !== 'object') return out;
  Object.entries(rec as Record<string, T>).forEach(([k, v]) => {
    const num = Number(k);
    if (Number.isFinite(num)) out[num] = v;
  });
  return out;
}

export async function checkIsAdmin(
  uid: string,
  email?: string | null,
  emailVerified?: boolean | null
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && ADMIN_EMAILS.has(email.toLowerCase())) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<FirestoreUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid || uid),
      name: String(data.name || ''),
      group: String(data.group || ''),
      role: data.role === 't' ? 't' : 's',
      pts: Number.isFinite(Number(data.pts)) ? Number(data.pts) : 0,
      doneCount: Number.isFinite(Number(data.doneCount)) ? Number(data.doneCount) : 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfileAndInit(params: {
  uid: string;
  email: string;
  name: string;
  group: string;
  role: UserRole;
  isAdminUser: boolean;
}): Promise<FirestoreUserProfile> {
  const safeName = sanitizeStr(params.name, 120, 'Пайдаланушы');
  const safeGroup = sanitizeStr(params.group, 40, params.role === 't' ? 'Педагог' : 'Жалпы');
  const safeRole: UserRole = params.isAdminUser && params.role === 't' ? 't' : 's';
  const safeEmail = sanitizeStr(params.email, 200, 'user@example.com');

  const userPath = `users/${params.uid}`;
  const privatePath = `users/${params.uid}/private/info`;
  const progressPath = `progress/${params.uid}`;

  try {
    const userRef = doc(db, 'users', params.uid);
    const existing = await getDoc(userRef);

    if (!existing.exists()) {
      await setDoc(userRef, {
        uid: params.uid,
        name: safeName,
        group: safeGroup,
        role: safeRole,
        pts: 0,
        doneCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const updatePayload: Record<string, unknown> = {
        name: safeName,
        group: safeGroup,
        updatedAt: serverTimestamp(),
      };
      if (params.isAdminUser) {
        updatePayload.role = safeRole;
      }
      await updateDoc(userRef, updatePayload);
    }

    const privRef = doc(db, 'users', params.uid, 'private', 'info');
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      await setDoc(privRef, {
        uid: params.uid,
        email: safeEmail,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(privRef, {
        email: safeEmail,
        updatedAt: serverTimestamp(),
      });
    }

    const progRef = doc(db, 'progress', params.uid);
    const progSnap = await getDoc(progRef);
    if (!progSnap.exists()) {
      await setDoc(progRef, {
        uid: params.uid,
        done: {},
        ans: {},
        pts: 0,
        cr: {},
        st: {},
        updatedAt: serverTimestamp(),
      });
    }

    const updated = await fetchUserProfile(params.uid);
    return (
      updated || {
        uid: params.uid,
        name: safeName,
        group: safeGroup,
        role: safeRole,
        pts: 0,
        doneCount: 0,
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} / ${privatePath} / ${progressPath}`);
  }
}

export async function fetchCloudProgress(uid: string): Promise<UserProgress> {
  const path = `progress/${uid}`;
  try {
    const ref = doc(db, 'progress', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        done: {},
        ans: {},
        pts: 0,
        cr: {},
        st: {},
        updatedAt: serverTimestamp(),
      });
      return emptyProgress();
    }
    const data = snap.data();
    return {
      done: toNumberKeyRecord<number>(data.done),
      ans: (data.ans && typeof data.ans === 'object' ? data.ans : {}) as Record<string, number>,
      pts: Number.isFinite(Number(data.pts)) ? Number(data.pts) : 0,
      cr: toNumberKeyRecord<string>(data.cr),
      st: toNumberKeyRecord<number>(data.st),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncCloudProgress(uid: string, progress: UserProgress): Promise<void> {
  const safePts = Math.max(0, Math.min(100000, Math.round(progress.pts || 0)));
  const doneKeys = Object.keys(progress.done || {});
  const safeDoneCount = Math.max(0, Math.min(60, doneKeys.length));
  const safeDone = toStringKeyRecord(progress.done || {});
  const safeCr = toStringKeyRecord(progress.cr || {});
  const safeSt = toStringKeyRecord(progress.st || {});
  const safeAns = progress.ans || {};

  const progPath = `progress/${uid}`;
  try {
    const progRef = doc(db, 'progress', uid);
    const progSnap = await getDoc(progRef);
    if (!progSnap.exists()) {
      await setDoc(progRef, {
        uid,
        done: safeDone,
        ans: safeAns,
        pts: safePts,
        cr: safeCr,
        st: safeSt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(progRef, {
        done: safeDone,
        ans: safeAns,
        pts: safePts,
        cr: safeCr,
        st: safeSt,
        updatedAt: serverTimestamp(),
      });
    }

    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      pts: safePts,
      doneCount: safeDoneCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, progPath);
  }
}

export async function resetCloudProgress(uid: string): Promise<void> {
  const progPath = `progress/${uid}`;
  try {
    await updateDoc(doc(db, 'progress', uid), {
      done: {},
      ans: {},
      pts: 0,
      cr: {},
      st: {},
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', uid), {
      pts: 0,
      doneCount: 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, progPath);
  }
}

export async function fetchStudentsForTeacher(maxRows = 100): Promise<FirestoreUserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(maxRows));
    const snap = await getDocs(q);
    const list: FirestoreUserProfile[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.role === 's') {
        list.push({
          uid: String(data.uid || docSnap.id),
          name: String(data.name || ''),
          group: String(data.group || ''),
          role: 's',
          pts: Number.isFinite(Number(data.pts)) ? Number(data.pts) : 0,
          doneCount: Number.isFinite(Number(data.doneCount)) ? Number(data.doneCount) : 0,
        });
      }
    });
    return list.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantTeacherRoleByUid(targetUid: string, grantedByUid: string): Promise<void> {
  const cleanUid = targetUid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('Жарамсыз UID форматы.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      grantedBy: grantedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
