import { BookOpen, Check, CircleAlert, ExternalLink } from 'lucide-react'

const environmentKeys = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_APP_ID',
]

function FirebaseSetupPage() {
  return (
    <main className="setup-page">
      <section aria-labelledby="setup-title" className="setup-card">
        <div className="setup-brand">
          <span className="setup-brand__seal">
            <BookOpen size={22} />
          </span>
          <span>eLIB</span>
        </div>
        <p className="setup-eyebrow">BIR MARTALIK SOZLASH</p>
        <h1 id="setup-title">Kutubxonangizni ulang</h1>
        <p className="setup-description">
          eLIB kitoblaringizni Firebase’da xavfsiz saqlaydi. Firebase loyiha
          ma’lumotlari kiritilmaguncha kitoblar yoki demo ma’lumotlar
          ko‘rsatilmaydi.
        </p>

        <div className="setup-alert">
          <CircleAlert aria-hidden="true" size={18} />
          <span>Firebase muhiti hozircha sozlanmagan.</span>
        </div>

        <ol className="setup-steps">
          <li>
            <span className="setup-steps__number">01</span>
            <span>
              <strong>Firebase loyihasi yarating</strong>
              <small>
                Authentication va Firestore Database’ni yoqing. Muqova rasmlarini
                yuklash uchun Firebase Storage ham kerak.
              </small>
            </span>
            <a
              aria-label="Firebase Console’ni ochish"
              href="https://console.firebase.google.com/"
              rel="noreferrer"
              target="_blank"
            >
              <ExternalLink size={15} />
            </a>
          </li>
          <li>
            <span className="setup-steps__number">02</span>
            <span>
              <strong>Firebase Web App sozlamalarini oling</strong>
              <small>Loyiha sozlamalaridagi ilova konfiguratsiyasidan foydalaning.</small>
            </span>
          </li>
          <li>
            <span className="setup-steps__number">03</span>
            <span>
              <strong>Root papkada .env.local yarating</strong>
              <small>Quyidagi kalitlarni Firebase qiymatlari bilan to‘ldiring:</small>
            </span>
          </li>
        </ol>

        <pre className="setup-code">
          {environmentKeys.map((key) => `${key}=`).join('\n')}
        </pre>

        <div className="setup-note">
          <Check aria-hidden="true" size={15} />
          <span>
            So‘ng <code>npm.cmd run dev</code> serverini qayta ishga tushiring.
            Qiymatlar source code’ga kiritilmaydi.
          </span>
        </div>
        <p className="setup-footer">
          Firestore va muqova rasmlari uchun Storage xavfsizlik qoidalarini sozlang.
          PDF/EPUB kitob fayllari esa shu brauzerning IndexedDB xotirasida saqlanadi.
        </p>
      </section>
    </main>
  )
}

export default FirebaseSetupPage
