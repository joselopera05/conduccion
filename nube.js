// Sesión y datos en Firebase. Los datos viven en usuarios/{uid}/conduccion/datos y sus subcolecciones.
// Usa una app de Firebase con nombre propio para no mezclar la sesión ni la copia local con las de Finanzas (mismo dominio).
(() => {
"use strict";
const $ = id => document.getElementById(id), B = document.body.classList;
const ERR = {"auth/invalid-credential":"El correo o la contraseña no coinciden.", "auth/wrong-password":"El correo o la contraseña no coinciden.", "auth/user-not-found":"El correo o la contraseña no coinciden.", "auth/invalid-email":"Escribe un correo válido.", "auth/too-many-requests":"Demasiados intentos. Espera unos minutos.", "auth/network-request-failed":"No hay conexión. Inténtalo de nuevo.", "auth/user-disabled":"Este usuario está desactivado."};
const errTxt = e => ERR[e && e.code] || "No se pudo entrar. Inténtalo de nuevo.";
let auth = null, db = null;

const cuota = p => p.catch(e => { throw e && e.code === "resource-exhausted" ? Object.assign(new Error("cuota"), {code:"quota_exceeded"}) : e; });
// Lee siempre del servidor: así se compara con lo último y sin conexión falla de una vez (la cola de app.js reintenta).
const envDoc = ref => ({
  get: () => cuota(ref.get({source:"server"})).then(s => ({exists:s.exists, data:() => s.data()})),
  set: b => cuota(ref.set(b)),
  delete: () => cuota(ref.delete()),
  // cambia solo los ajustes enviados; las claves "modos.x.y" y "_ts" se escriben campo por campo
  update: p => { const args = [], F = (...k) => new firebase.firestore.FieldPath(...k);
    Object.entries(p).forEach(([k, v]) => {
      if (k === "_ts") Object.entries(v).forEach(([a, t]) => args.push(F("_ts", a), t));
      else if (k === "modos") Object.entries(v).forEach(([m, o]) => Object.entries(o).forEach(([a, x]) => args.push(F("modos", m, a), x)));
      else args.push(F(k), v); });
    return cuota(ref.update(...args)); },
  onSnapshot: (ok, mal) => ref.onSnapshot({includeMetadataChanges:true}, ok, mal),
  collection: c => { const r = ref.collection(c); return {doc:k => envDoc(r.doc(k)), onSnapshot:(ok, mal) => r.onSnapshot({includeMetadataChanges:true}, ok, mal)}; }
});

window.Nube = {
  // se resuelve cuando hay una sesión abierta
  conectar: async () => {
    const app = firebase.apps.find(a => a.name === "conduccion") || firebase.initializeApp(window.CONDUCCION_FIREBASE, "conduccion");
    auth = app.auth(); db = app.firestore(); auth.languageCode = "es";
    await db.enablePersistence({synchronizeTabs:true}).catch(() => {});
    return new Promise(res => { let uid = null;
      auth.onAuthStateChanged(u => {
        if (uid && (!u || u.uid !== uid)) { location.reload(); return; }
        B.remove("espera"); B.toggle("sin-sesion", !u);
        if (!u) { $("lg-mail").focus(); return; }
        if (!uid) { uid = u.uid; res({id:uid, base:envDoc(db.collection("usuarios").doc(uid).collection("conduccion").doc("datos"))}); } }); });
  },
  salir: async () => {
    try { Object.keys(localStorage).filter(k => k.startsWith("conduccion-") && k !== "conduccion-tema").forEach(k => localStorage.removeItem(k)); } catch (e) {}
    try { await db.terminate(); await db.clearPersistence(); } catch (e) {}
    await auth.signOut().catch(() => {}); location.reload(); }
};
$("lg-form").addEventListener("submit", async e => { e.preventDefault(); const b = $("lg-go"); $("lg-err").textContent = ""; b.disabled = true;
  try { await auth.signInWithEmailAndPassword($("lg-mail").value.trim(), $("lg-pass").value); $("lg-pass").value = ""; } catch (er) { $("lg-err").textContent = errTxt(er); } finally { b.disabled = false; } });
$("lg-olvido").addEventListener("click", async () => { const m = $("lg-mail").value.trim(); if (!m) { $("lg-err").textContent = "Escribe primero tu correo."; return; }
  try { await auth.sendPasswordResetEmail(m); $("lg-err").textContent = "Si ese correo tiene usuario, te llegará un enlace para cambiar la contraseña."; } catch (er) { $("lg-err").textContent = errTxt(er); } });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
