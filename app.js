const selectorArchivo = document.querySelector("#archivo");
const controles = document.querySelector("#controles");
const audioOriginal = document.querySelector("#original");
const controlTono = document.querySelector("#tono");
const controlVelocidad = document.querySelector("#velocidad");
const controlVolumen = document.querySelector("#volumen");
const botonReproducir = document.querySelector("#reproducir");
const estado = document.querySelector("#estado");

let contexto;
let fuente;
let filtro;
let ganancia;
let urlAudio;

function mostrarValores() {
  document.querySelector("#valorTono").textContent =
    Number(controlTono.value).toFixed(2);
  document.querySelector("#valorVelocidad").textContent =
    Number(controlVelocidad.value).toFixed(2);
  document.querySelector("#valorVolumen").textContent =
    controlVolumen.value;
}

function actualizarAudio() {
  if (!contexto || !filtro || !ganancia) return;

  filtro.frequency.value = 1000 * Number(controlTono.value);
  audioOriginal.playbackRate = Number(controlVelocidad.value);
  ganancia.gain.value = Number(controlVolumen.value) / 100;
  mostrarValores();
}

selectorArchivo.addEventListener("change", () => {
  const archivo = selectorArchivo.files[0];
  if (!archivo) return;

  if (urlAudio) URL.revokeObjectURL(urlAudio);

  urlAudio = URL.createObjectURL(archivo);
  audioOriginal.src = urlAudio;
  controles.hidden = false;
  estado.textContent = `Archivo cargado: ${archivo.name}`;
});

botonReproducir.addEventListener("click", async () => {
  if (!audioOriginal.src) {
    estado.textContent = "Primero selecciona un archivo de audio.";
    return;
  }

  try {
    if (!contexto) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      contexto = new AudioContext();

      fuente = contexto.createMediaElementSource(audioOriginal);
      filtro = contexto.createBiquadFilter();
      ganancia = contexto.createGain();

      filtro.type = "peaking";
      filtro.Q.value = 0.8;

      fuente.connect(filtro);
      filtro.connect(ganancia);
      ganancia.connect(contexto.destination);
    }

    await contexto.resume();
    actualizarAudio();
    await audioOriginal.play();
    estado.textContent =
      "Reproduciendo la copia. Puedes ajustar los controles mientras suena.";
  } catch (error) {
    estado.textContent =
      "No se pudo reproducir el audio. Prueba con un archivo MP3 o WAV.";
    console.error(error);
  }
});

controlTono.addEventListener("input", actualizarAudio);
controlVelocidad.addEventListener("input", actualizarAudio);
controlVolumen.addEventListener("input", actualizarAudio);

mostrarValores();