// Footer → Profil (Des 2026, perintah founder 5 Des 2026).
//
// Footer aplikasi (logo + 6 tautan + integrity statement) dihapus dari
// App.tsx dan isinya dipindah ke layar Profil (ProfileView, seksi
// "Informasi & Legal") dengan destinasi yang sama persis seperti footer
// lama. Tes penjaga source-level (pola senstoriaN11.test.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translations } from './i18n.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel: string) => readFileSync(path.join(__dirname, rel), 'utf-8');

// ── Footer tidak lagi dirender App.tsx ──
test('Footer → Profil: tidak ada elemen <footer> di App.tsx', () => {
  const app = readSrc('../App.tsx');
  assert.ok(!app.includes('<footer'), 'elemen <footer> masih ada di App.tsx');
  assert.ok(!app.includes('</footer>'), 'penutup </footer> masih ada di App.tsx');
  // Komentar penghapus tetap menjelaskan ke mana isi footer pergi.
  assert.ok(app.includes('FOOTER DIHAPUS'), 'komentar pemindahan footer hilang');
  assert.ok(app.includes('dipindah ke layar'), 'komentar tujuan pemindahan hilang');
});

// ── Wiring: 6 callback footer → ProfileView ──
test('Footer → Profil: App.tsx menyambung 6 destinasi footer ke ProfileView', () => {
  const app = readSrc('../App.tsx');
  assert.ok(app.includes("onOpenAboutSenstoria={() => goLegal('terms')}"), 'About Senstoria tidak ke goLegal(terms)');
  assert.ok(app.includes("onOpenPrivacy={() => goLegal('privacy')}"), 'Privacy tidak ke goLegal(privacy)');
  assert.ok(app.includes("onOpenTerms={() => goLegal('terms')}"), 'Terms tidak ke goLegal(terms)');
  assert.ok(app.includes("onOpenAffiliate={() => goLegal('affiliate')}"), 'Affiliate tidak ke goLegal(affiliate)');
  assert.ok(app.includes("onOpenDataRights={() => handleOpenLegalModal('data_rights')}"), 'Data Rights tidak ke LegalModal data_rights');
  assert.ok(app.includes("onOpenContact={() => handleOpenLegalModal('contact')}"), 'Contact tidak ke LegalModal contact');
});

// ── ProfileView: seksi legal + integrity statement ──
test('Footer → Profil: ProfileView merender seksi legal + integrity statement', () => {
  const profile = readSrc('../components/ProfileView.tsx');
  assert.ok(profile.includes('legalHeading'), 'heading seksi legal hilang');
  assert.ok(profile.includes('legalRows'), 'daftar baris legal hilang');
  // Label dipakai ulang dari kunci footer yang sama (teks identik).
  assert.ok(profile.includes('t.footer.about'), 'label About bukan dari kunci footer');
  assert.ok(profile.includes('t.footer.privacy'), 'label Privacy bukan dari kunci footer');
  assert.ok(profile.includes('t.footer.terms'), 'label Terms bukan dari kunci footer');
  assert.ok(profile.includes('t.footer.affiliateDisclosure'), 'label Affiliate bukan dari kunci footer');
  assert.ok(profile.includes('t.app.dataRightsButton'), 'label Data Rights bukan dari kunci app');
  assert.ok(profile.includes('t.footer.contact'), 'label Contact bukan dari kunci footer');
  // Integrity statement dipertahankan verbatim di bawah daftar.
  assert.ok(profile.includes('t.footer.integrityStatement'), 'integrity statement hilang dari Profil');
  // Keenam callback dipakai oleh baris legal.
  for (const cb of ['onOpenAboutSenstoria', 'onOpenPrivacy', 'onOpenTerms', 'onOpenAffiliate', 'onOpenDataRights', 'onOpenContact']) {
    assert.ok(profile.includes(cb), `callback ${cb} tidak dipakai di ProfileView`);
  }
});

// ── Tidak ada duplikasi dengan "Tentang Versi Ini" ──
test('Footer → Profil: "Tentang Versi Ini" tetap ada dan berbeda dari "Tentang Senstoria"', () => {
  const profile = readSrc('../components/ProfileView.tsx');
  assert.ok(profile.includes('onNavigateToAbout'), 'baris Tentang Versi Ini hilang');
  assert.ok(profile.includes('t.profileView.about'), 'label Tentang Versi Ini hilang');
  // Baris versi membuka view 'about' (App.tsx), bukan tab legal.
  const app = readSrc('../App.tsx');
  assert.ok(app.includes("onNavigateToAbout={() => setView('about')}"), 'Tentang Versi Ini tidak lagi ke view about');
});

// ── i18n: kunci heading + kunci footer utuh di kedua locale ──
test('Footer → Profil: kunci i18n legalHeading + footer lengkap (id + en)', () => {
  for (const locale of ['id', 'en'] as const) {
    const t = translations[locale];
    assert.ok(t.profileView.legalHeading.length > 0, `legalHeading kosong (${locale})`);
    assert.ok(t.footer.about.length > 0, `footer.about kosong (${locale})`);
    assert.ok(t.footer.privacy.length > 0, `footer.privacy kosong (${locale})`);
    assert.ok(t.footer.terms.length > 0, `footer.terms kosong (${locale})`);
    assert.ok(t.footer.affiliateDisclosure.length > 0, `footer.affiliateDisclosure kosong (${locale})`);
    assert.ok(t.footer.contact.length > 0, `footer.contact kosong (${locale})`);
    assert.ok(t.footer.integrityStatement.length > 0, `footer.integrityStatement kosong (${locale})`);
  }
  // Integrity statement ID + EN tetap berbeda (bukan satu string disalin).
  assert.notEqual(translations.id.footer.integrityStatement, translations.en.footer.integrityStatement, 'integrity ID/EN identik');
});
