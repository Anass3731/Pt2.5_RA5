/*
 * Archivo JavaScript de la sección Gestiona.
 * Permite mostrar, crear y eliminar videojuegos del array compartido con script.js.
 */

// Seleccionamos los elementos necesarios del menú y de la sección Gestiona.
const botonGestiona = document.getElementById("botonGestiona");
const seccioGestionaDOM = document.getElementById("seccioGestiona");

/**
 * Obtiene el array original de videojuegos creado en script.js.
 * window.videojocs conserva exactamente el mismo array, sin crear uno nuevo.
 * @returns {Array} Array de objetos videojoc.
 */
function obtenirVideojocs() {
    return window.videojocs;
}

/**
 * Crea una celda de tabla y añade el texto indicado.
 * @param {string} text Texto que se mostrará dentro de la celda.
 * @returns {HTMLTableCellElement} Celda creada.
 */
function crearCelda(text) {
    const celda = document.createElement("td");
    celda.textContent = text;
    return celda;
}

/**
 * Dibuja toda la tabla dinámica con los videojuegos actuales.
 * También añade los botones Crea, Esborra y Modifica al final.
 * @returns {void}
 */
function pintarTaulaGestiona() {
    const llistaJocs = obtenirVideojocs();
    seccioGestionaDOM.innerHTML = "";

    // Creamos la tabla y su cabecera.
    const tabla = document.createElement("table");
    const filaCabecera = document.createElement("tr");
    const primeraCabecera = document.createElement("th");
    primeraCabecera.textContent = "Selecciona";
    filaCabecera.appendChild(primeraCabecera);

    const nombresColumnas = ["ID", "Tipus", "Nom", "Consola", "Preu", "Disponible", "Companyia"];
    nombresColumnas.forEach(function(nombreColumna) {
        const cabecera = document.createElement("th");
        cabecera.textContent = nombreColumna;
        filaCabecera.appendChild(cabecera);
    });
    tabla.appendChild(filaCabecera);

    // Recorremos el array original y creamos una fila por cada videojoc.
    llistaJocs.forEach(function(joc) {
        const fila = document.createElement("tr");

        // La primera celda contiene el checkbox que permite seleccionar el videojoc.
        const celdaCheckbox = document.createElement("td");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = "videojocSeleccionat";
        checkbox.value = String(joc.id);
        celdaCheckbox.appendChild(checkbox);
        fila.appendChild(celdaCheckbox);

        fila.appendChild(crearCelda(String(joc.id)));
        fila.appendChild(crearCelda(joc.tipus));
        fila.appendChild(crearCelda(joc.nom));
        fila.appendChild(crearCelda(joc.consola.join(", ")));
        fila.appendChild(crearCelda(String(joc.preu)));
        fila.appendChild(crearCelda(joc.disponible ? "Sí" : "No"));
        fila.appendChild(crearCelda(joc.companyia));

        tabla.appendChild(fila);
    });

    seccioGestionaDOM.appendChild(tabla);

    // Creamos los tres botones obligatorios al pie de la tabla.
    const contenedorBotones = document.createElement("div");

    const botonCrea = document.createElement("button");
    botonCrea.type = "button";
    botonCrea.textContent = "Crea";
    botonCrea.addEventListener("click", mostrarFormularioCrea);

    const botonEsborra = document.createElement("button");
    botonEsborra.type = "button";
    botonEsborra.textContent = "Esborra";
    botonEsborra.addEventListener("click", eliminarVideojocsSeleccionats);

    const botonModifica = document.createElement("button");
    botonModifica.type = "button";
    botonModifica.textContent = "Modifica";

    contenedorBotones.appendChild(botonCrea);
    contenedorBotones.appendChild(botonEsborra);
    contenedorBotones.appendChild(botonModifica);
    seccioGestionaDOM.appendChild(contenedorBotones);
}

/**
 * Elimina los videojuegos que tengan su checkbox marcado.
 * Si no hay selecciones, no modifica el array.
 * @returns {void}
 */
function eliminarVideojocsSeleccionats() {
    const checkboxes = seccioGestionaDOM.querySelectorAll(
        'input[name="videojocSeleccionat"]:checked'
    );

    if (checkboxes.length === 0) {
        return;
    }

    // Guardamos los identificadores seleccionados para poder comparar.
    const idsSeleccionados = [];
    checkboxes.forEach(function(checkbox) {
        idsSeleccionados.push(Number(checkbox.value));
    });

    // Recorremos desde el final para borrar sin desplazar incorrectamente otros elementos.
    const llistaJocs = obtenirVideojocs();
    for (let indice = llistaJocs.length - 1; indice >= 0; indice -= 1) {
        if (idsSeleccionados.includes(llistaJocs[indice].id)) {
            llistaJocs.splice(indice, 1);
        }
    }

    pintarTaulaGestiona();
}

/**
 * Comprueba si todos los datos del formulario cumplen las reglas.
 * También activa o desactiva el botón Envia.
 * @param {HTMLFormElement} formulario Formulario que se quiere comprobar.
 * @param {HTMLButtonElement} botonEnvia Botón de envío del formulario.
 * @returns {void}
 */
function validarFormulario(formulario, botonEnvia) {
    const idTexto = formulario.elements["id"].value.trim();
    const tipus = formulario.elements["tipus"].value;
    const nom = formulario.elements["nom"].value.trim();
    const preuTexto = formulario.elements["preu"].value.trim();
    const companyia = formulario.elements["companyia"].value;

    // Comprobamos que el ID sea numérico y que no exista ya en el array.
    const idValido = /^\d+$/.test(idTexto);
    const id = Number(idTexto);
    const idRepetido = obtenirVideojocs().some(function(joc) {
        return joc.id === id;
    });

    // El nombre solo puede contener letras, números y espacios.
    const nomValido = /^[A-Za-zÀ-ÿ0-9 ]+$/.test(nom);
    const consolasSeleccionadas = formulario.querySelectorAll(
        'input[name="consola"]:checked'
    );
    const preuValido = preuTexto !== "" &&
        Number.isFinite(Number(preuTexto)) &&
        Number(preuTexto) >= 0;
    const disponibilidad = formulario.querySelector(
        'input[name="disponible"]:checked'
    );

    const formularioValido =
        idTexto !== "" &&
        idValido &&
        !idRepetido &&
        tipus !== "" &&
        nomValido &&
        consolasSeleccionadas.length > 0 &&
        preuValido &&
        disponibilidad !== null &&
        companyia !== "";

    botonEnvia.disabled = !formularioValido;
}

/**
 * Crea y muestra debajo de la tabla el formulario de creación.
 * @returns {void}
 */
function mostrarFormularioCrea() {
    // Si el formulario ya existe, no creamos otro.
    if (document.getElementById("formularioCreaVideojoc")) {
        return;
    }

    const formulario = document.createElement("form");
    formulario.id = "formularioCreaVideojoc";

    const etiquetaId = document.createElement("label");
    etiquetaId.textContent = "ID: ";
    const inputId = document.createElement("input");
    inputId.type = "number";
    inputId.name = "id";
    inputId.required = true;
    etiquetaId.appendChild(inputId);
    formulario.appendChild(etiquetaId);

    const etiquetaTipus = document.createElement("label");
    etiquetaTipus.textContent = "Tipus: ";
    const selectTipus = document.createElement("select");
    selectTipus.name = "tipus";
    selectTipus.required = true;

    const opcionTipusVacia = document.createElement("option");
    opcionTipusVacia.value = "";
    opcionTipusVacia.textContent = "Selecciona un tipus";
    selectTipus.appendChild(opcionTipusVacia);

    const tipusPermitidos = ["acció", "aventura", "rol", "estratègia", "simulació", "altres"];
    tipusPermitidos.forEach(function(tipus) {
        const opcion = document.createElement("option");
        opcion.value = tipus;
        opcion.textContent = tipus;
        selectTipus.appendChild(opcion);
    });
    etiquetaTipus.appendChild(selectTipus);
    formulario.appendChild(etiquetaTipus);

    const etiquetaNom = document.createElement("label");
    etiquetaNom.textContent = "Nom del videojoc: ";
    const inputNom = document.createElement("input");
    inputNom.type = "text";
    inputNom.name = "nom";
    inputNom.pattern = "[A-Za-zÀ-ÿ0-9 ]+";
    inputNom.required = true;
    etiquetaNom.appendChild(inputNom);
    formulario.appendChild(etiquetaNom);

    const grupoConsolas = document.createElement("fieldset");
    const leyendaConsolas = document.createElement("legend");
    leyendaConsolas.textContent = "Consola:";
    grupoConsolas.appendChild(leyendaConsolas);

    const consolasPermitidas = [
        "Play5",
        "Play4",
        "Play3",
        "Nintendo Switch2",
        "Nintendo Switch",
        "XBOX Series X",
        "XBOX Series S"
    ];
    consolasPermitidas.forEach(function(consola) {
        const etiquetaConsola = document.createElement("label");
        const checkboxConsola = document.createElement("input");
        checkboxConsola.type = "checkbox";
        checkboxConsola.name = "consola";
        checkboxConsola.value = consola;
        etiquetaConsola.appendChild(checkboxConsola);
        etiquetaConsola.appendChild(document.createTextNode(" " + consola));
        grupoConsolas.appendChild(etiquetaConsola);
    });
    formulario.appendChild(grupoConsolas);

    const etiquetaPreu = document.createElement("label");
    etiquetaPreu.textContent = "Preu: ";
    const inputPreu = document.createElement("input");
    inputPreu.type = "number";
    inputPreu.name = "preu";
    inputPreu.min = "0";
    inputPreu.step = "0.01";
    inputPreu.required = true;
    etiquetaPreu.appendChild(inputPreu);
    formulario.appendChild(etiquetaPreu);

    const grupoDisponible = document.createElement("fieldset");
    const leyendaDisponible = document.createElement("legend");
    leyendaDisponible.textContent = "Disponible:";
    grupoDisponible.appendChild(leyendaDisponible);

    ["Sí", "No"].forEach(function(textoDisponible) {
        const etiquetaDisponible = document.createElement("label");
        const radioDisponible = document.createElement("input");
        radioDisponible.type = "radio";
        radioDisponible.name = "disponible";
        radioDisponible.value = textoDisponible === "Sí" ? "true" : "false";
        radioDisponible.required = true;
        etiquetaDisponible.appendChild(radioDisponible);
        etiquetaDisponible.appendChild(document.createTextNode(" " + textoDisponible));
        grupoDisponible.appendChild(etiquetaDisponible);
    });
    formulario.appendChild(grupoDisponible);

    const etiquetaCompanyia = document.createElement("label");
    etiquetaCompanyia.textContent = "Companyia: ";
    const selectCompanyia = document.createElement("select");
    selectCompanyia.name = "companyia";
    selectCompanyia.required = true;

    const opcionCompanyiaVacia = document.createElement("option");
    opcionCompanyiaVacia.value = "";
    opcionCompanyiaVacia.textContent = "Selecciona una companyia";
    selectCompanyia.appendChild(opcionCompanyiaVacia);

    const companyiasPermitidas = ["Nintendo", "Rockstar Games", "EA Sports", "Ubisoft", "Sony"];
    companyiasPermitidas.forEach(function(companyia) {
        const opcion = document.createElement("option");
        opcion.value = companyia;
        opcion.textContent = companyia;
        selectCompanyia.appendChild(opcion);
    });
    etiquetaCompanyia.appendChild(selectCompanyia);
    formulario.appendChild(etiquetaCompanyia);

    const botonEnvia = document.createElement("button");
    botonEnvia.type = "submit";
    botonEnvia.textContent = "Envia";
    botonEnvia.disabled = true;
    formulario.appendChild(botonEnvia);

    // Actualizamos el botón en cada cambio de cualquier campo del formulario.
    formulario.addEventListener("input", function() {
        validarFormulario(formulario, botonEnvia);
    });
    formulario.addEventListener("change", function() {
        validarFormulario(formulario, botonEnvia);
    });

    formulario.addEventListener("submit", function(evento) {
        evento.preventDefault();
        validarFormulario(formulario, botonEnvia);
        if (botonEnvia.disabled) {
            return;
        }
        crearVideojocDesdeFormulario(formulario);
    });

    seccioGestionaDOM.appendChild(formulario);
}

/**
 * Lee los datos válidos del formulario y crea un objeto videojoc nuevo.
 * El nuevo objeto usa las mismas propiedades y tipos que el array original.
 * @param {HTMLFormElement} formulario Formulario que contiene los datos.
 * @returns {void}
 */
function crearVideojocDesdeFormulario(formulario) {
    const consolasMarcadas = formulario.querySelectorAll(
        'input[name="consola"]:checked'
    );
    const consolas = [];
    consolasMarcadas.forEach(function(checkbox) {
        consolas.push(checkbox.value);
    });

    const disponibleMarcada = formulario.querySelector(
        'input[name="disponible"]:checked'
    );

    const nuevoVideojoc = {
        id: Number(formulario.elements["id"].value),
        tipus: formulario.elements["tipus"].value,
        nom: formulario.elements["nom"].value.trim(),
        consola: consolas,
        preu: Number(formulario.elements["preu"].value),
        disponible: disponibleMarcada.value === "true",
        companyia: formulario.elements["companyia"].value
    };

    obtenirVideojocs().push(nuevoVideojoc);
    pintarTaulaGestiona();
}

// Cuando se pulsa Gestiona se muestra la sección y se refresca la tabla completa.
botonGestiona.addEventListener("click", function() {
    pintarTaulaGestiona();
});
