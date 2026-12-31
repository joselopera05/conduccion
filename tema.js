// Modo claro u oscuro. Va antes de los estilos para que la pantalla no parpadee. Se recuerda en cada dispositivo.
window.ponerTema = t => { document.documentElement.dataset.theme = t; document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#1C1C1E" : "#FFFFFF"; };
let t = "light"; try { if (localStorage.getItem("conduccion-tema") === "dark") t = "dark"; } catch (e) {}
window.ponerTema(t);
