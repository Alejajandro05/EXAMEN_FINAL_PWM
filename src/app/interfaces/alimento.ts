import { Injectable, NgZone, inject } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  doc,
  deleteDoc,
  updateDoc,
  onSnapshot
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AlimentosService {
  private firestore: Firestore = inject(Firestore);
  private zone: NgZone = inject(NgZone);

  getCollection<T>(path: string): Observable<T[]> {
    return new Observable<T[]>((subscriber) => {
      const ref = collection(this.firestore, path);

      const unsubscribe = onSnapshot(
        ref,
        (snapshot) => {
          const data = snapshot.docs.map((documento) => ({
            id: documento.id,
            ...documento.data()
          })) as T[];

          this.zone.run(() => {
            subscriber.next(data);
          });
        },
        (error) => {
          this.zone.run(() => {
            subscriber.error(error);
          });
        }
      );

      return () => unsubscribe();
    });
  }

  createDoc(path: string, data: object) {
    return addDoc(collection(this.firestore, path), data);
  }

  updateDoc(path: string, id: string, data: object) {
    return updateDoc(doc(this.firestore, `${path}/${id}`), data);
  }

  deleteDoc(path: string, id: string) {
    return deleteDoc(doc(this.firestore, `${path}/${id}`));
  }
}
