import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCkmHdbJQ86RE7-enmbtwAOjBxN0tcEe-Q",
  authDomain: "examen-angular-a4f16.firebaseapp.com",
  projectId: "examen-angular-a4f16",
  storageBucket: "examen-angular-a4f16.firebasestorage.app",
  messagingSenderId: "649102500481",
  appId: "1:649102500481:web:0a3c7142ed79f01e272380"
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore())
  ]
};
