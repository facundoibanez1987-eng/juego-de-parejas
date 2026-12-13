/* Importamos los estilos */
import './style.scss';

/* Configuración de LocalStorage */
const CLAVE_PARTIDA = "juegoParejas";

/* Seleccionamos los elementos */
const tablero = document.querySelector("#tablero");
const contadorMovimientos = document.querySelector("#movimientos");
const contadorTiempo = document.querySelector("#tiempo");

/* Emojis del juego */
const emojisOriginales = [
    "🐶", "🐶", "🐱", "🐱",
    "🦁", "🦁", "🐸", "🐸",
    "🐵", "🐵", "🐼", "🐼",
    "🦊", "🦊", "🐰", "🐰",
    "🐨", "🐨", "🐯", "🐯",
    "🐷", "🐷", "🐮", "🐮",
    "🐙", "🐙", "🦄", "🦄",
    "🐢", "🐢"
];

/* Recuperamos la partida guardada */
let partidaGuardada = null;

try {
    partidaGuardada = JSON.parse(localStorage.getItem(CLAVE_PARTIDA));
} catch {
    localStorage.removeItem(CLAVE_PARTIDA);
}

/* Comprobamos que los datos sean válidos */
if (
    !partidaGuardada ||
    !Array.isArray(partidaGuardada.emojis) ||
    partidaGuardada.emojis.length !== 30
) {
    partidaGuardada = null;
}

/* Mezclamos los emojis si es una partida nueva */
let emojis = partidaGuardada
    ? partidaGuardada.emojis
    : [...emojisOriginales].sort(() => Math.random() - 0.5);

/* Variables del juego */
let primeraTarjeta = null;
let segundaTarjeta = null;
let bloquearTablero = false;

let movimientos = partidaGuardada?.movimientos ?? 0;
let parejasEncontradas = partidaGuardada?.parejasEncontradas ?? 0;
let segundos = partidaGuardada?.segundos ?? 0;

let intervalo = null;
let partidaIniciada = partidaGuardada?.partidaIniciada ?? false;
let partidaCompletada = partidaGuardada?.partidaCompletada ?? false;

const tarjetas = [];

contadorMovimientos.textContent = movimientos;

/* Formateamos el tiempo */
function formatearTiempo() {
    const minutos = Math.floor(segundos / 60);
    const restoSegundos = segundos % 60;

    return `${String(minutos).padStart(2, "0")}:${String(restoSegundos).padStart(2, "0")}`;
}

contadorTiempo.textContent = formatearTiempo();

/* Guardamos el estado de la partida */
function guardarPartida() {
    const estado = {
        emojis,
        movimientos,
        parejasEncontradas,
        segundos,
        partidaIniciada,
        partidaCompletada,
        tarjetasAcertadas: tarjetas
            .map((tarjeta, indice) =>
                tarjeta.classList.contains("acertada") ? indice : null
            )
            .filter(indice => indice !== null),
        primeraIndice: primeraTarjeta
            ? tarjetas.indexOf(primeraTarjeta)
            : null
    };

    localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(estado));
}

/* Iniciamos el cronómetro */
function iniciarCronometro() {
    if (intervalo !== null || partidaCompletada) return;

    partidaIniciada = true;

    intervalo = setInterval(() => {
        segundos++;

        contadorTiempo.textContent = formatearTiempo();

        guardarPartida();

    }, 1000);
}

/* Mostramos la victoria */
function mostrarVictoria() {
    clearInterval(intervalo);
    intervalo = null;

    partidaCompletada = true;

    document.querySelector("#resultado-final").textContent =
        `Tiempo: ${formatearTiempo()} | Movimientos: ${movimientos}`;

    document.querySelector("#modal-victoria").style.display = "flex";

    guardarPartida();
}

/* Creamos las 30 tarjetas */
for (let i = 0; i < 30; i++) {

    const tarjeta = document.createElement("div");

    tarjeta.classList.add("card");

    tarjeta.dataset.emoji = emojis[i];

    tarjetas.push(tarjeta);

    /* Recuperamos las parejas acertadas */
    if (partidaGuardada?.tarjetasAcertadas?.includes(i)) {
        tarjeta.classList.add("acertada");
        tarjeta.textContent = emojis[i];
    }

    /* Evento click */
    tarjeta.addEventListener("click", () => {

        if (bloquearTablero || partidaCompletada) return;

        if (tarjeta === primeraTarjeta) return;

        if (tarjeta.classList.contains("acertada")) return;

        tarjeta.textContent = tarjeta.dataset.emoji;

        /* Primera tarjeta */
        if (primeraTarjeta === null) {

            iniciarCronometro();

            primeraTarjeta = tarjeta;

            guardarPartida();

            return;
        }

        /* Segunda tarjeta */
        segundaTarjeta = tarjeta;

        movimientos++;

        contadorMovimientos.textContent = movimientos;

        /* Comparamos los emojis */
        if (
            primeraTarjeta.dataset.emoji ===
            segundaTarjeta.dataset.emoji
        ) {

            parejasEncontradas++;

            primeraTarjeta.classList.add("acertada");
            segundaTarjeta.classList.add("acertada");

            primeraTarjeta = null;
            segundaTarjeta = null;

            if (parejasEncontradas === 15) {
                mostrarVictoria();
            } else {
                guardarPartida();
            }

        } else {

            bloquearTablero = true;

            const tarjetaA = primeraTarjeta;
            const tarjetaB = segundaTarjeta;

            primeraTarjeta = null;
            segundaTarjeta = null;

            guardarPartida();

            setTimeout(() => {

                tarjetaA.textContent = "";
                tarjetaB.textContent = "";

                bloquearTablero = false;

            }, 1000);
        }

    });

    tablero.appendChild(tarjeta);
}

/* Recuperamos la primera tarjeta seleccionada */
if (
    partidaGuardada?.primeraIndice !== null &&
    partidaGuardada?.primeraIndice !== undefined
) {
    primeraTarjeta = tarjetas[partidaGuardada.primeraIndice];

    if (primeraTarjeta && !primeraTarjeta.classList.contains("acertada")) {
        primeraTarjeta.textContent = primeraTarjeta.dataset.emoji;
    } else {
        primeraTarjeta = null;
    }
}

/* Recuperamos una partida completada */
if (partidaCompletada) {
    mostrarVictoria();
} else if (partidaIniciada) {
    iniciarCronometro();
}

/* Reiniciamos completamente la partida */
function reiniciarPartida() {
    localStorage.removeItem(CLAVE_PARTIDA);
    location.reload();
}

/* Botón de reinicio superior */
document.querySelector("#reiniciar-arriba")
    .addEventListener("click", reiniciarPartida);

/* Botón de reinicio inferior */
document.querySelector("#reiniciar")
    .addEventListener("click", reiniciarPartida);

/* Botón jugar nuevamente */
document.querySelector("#jugar-nuevamente")
    .addEventListener("click", reiniciarPartida);
