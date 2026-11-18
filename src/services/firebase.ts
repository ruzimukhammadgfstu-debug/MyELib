const requiredConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Object.values(requiredConfig).every(
  (value) => typeof value === 'string' && value.trim().length > 0,
)

export class FirebaseConfigurationError extends Error {
  constructor() {
    super(
      'Firebase sozlanmagan. Loyihaning root qismidagi .env.local fayliga .env.example dagi Firebase qiymatlarini kiriting.',
    )
    this.name = 'FirebaseConfigurationError'
  }
}

async function getFirebaseApp() {
  if (!isFirebaseConfigured) throw new FirebaseConfigurationError()
  const appSdk = await import('firebase/app')
  return appSdk.getApps().length > 0
    ? appSdk.getApp()
    : appSdk.initializeApp(requiredConfig)
}

export async function getFirebaseAuth() {
  const [app, authSdk] = await Promise.all([
    getFirebaseApp(),
    import('firebase/auth'),
  ])
  return authSdk.getAuth(app)
}

export async function getFirebaseServices() {
  const app = await getFirebaseApp()
  const [authSdk, firestoreSdk, storageSdk] = await Promise.all([
    import('firebase/auth'),
    import('firebase/firestore'),
    import('firebase/storage'),
  ])
  return {
    auth: authSdk.getAuth(app),
    db: firestoreSdk.getFirestore(app),
    storage: storageSdk.getStorage(app),
  }
}
