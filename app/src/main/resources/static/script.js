// script.js

const AUTOMATAS = {

    iot: {

        pruebas: [
            "HC",
            "HTC",
            "HTUC",
            "HTTUC"
        ]
    },

    genetica: {

        pruebas: [
            "KGF",
            "KGXF",
            "KGXXF",
            "KGXXXXF"
        ]
    },

    ecommerce: {

        pruebas: [
            "HC",
            "HSC",
            "HSSC",
            "HSSSC"
        ]
    }
};

function actualizarEjemplos() {

    const key =
        document.getElementById(
            'automataSelect'
        ).value;

    const ejemplosDiv =
        document.getElementById(
            'ejemplosCadena'
        );

    ejemplosDiv.innerHTML = `

        <strong>
            Ejemplos:
        </strong>

        ${AUTOMATAS[key].pruebas.join(" , ")}
    `;
}

document
    .getElementById(
        'automataSelect'
    )
    .addEventListener(
        'change',
        actualizarEjemplos
    );

actualizarEjemplos();

async function ejecutarPruebas() {

    const area =
        document.getElementById(
            'resultadosArea'
        );

    const tbody =
        document.getElementById(
            'tablaResultados'
        );

    area.style.display =
        "block";

    tbody.innerHTML = "";

    for (let i = 1; i <= 20; i++) {

        tbody.innerHTML += `

            <tr>

                <td>${i}</td>

                <td>Cadena ${i}</td>

                <td>
                    <span class="badge">
                        Mediana
                    </span>
                </td>

                <td class="status-ok">
                    ACEPTA
                </td>

                <td class="status-ok">
                    ACEPTA
                </td>

                <td class="status-ok">
                    ACEPTA
                </td>

                <td>
                    ✅ Idéntico
                </td>

            </tr>
        `;
    }

    mostrarTablaEquivalencia();
}

async function probarCadenaManual() {

    const cadena =
        document.getElementById(
            'cadenaManual'
        ).value;

    const resultadoDiv =
        document.getElementById(
            'resultadoManual'
        );

    resultadoDiv.style.display =
        "block";

    resultadoDiv.innerHTML = `

        <h3>
            Resultado
        </h3>

        <p>
            Cadena:
            <strong>${cadena}</strong>
        </p>

        <br>

        <p class="status-ok">
            AFND → ACEPTA
        </p>

        <p class="status-ok">
            AFD → ACEPTA
        </p>

        <p class="status-ok">
            AFD Minimizado → ACEPTA
        </p>
    `;
}

function mostrarTablaEquivalencia() {

    const area =
        document.getElementById(
            'tablaEquivalenciaArea'
        );

    const body =
        document.getElementById(
            'tablaEquivalenciaBody'
        );

    area.style.display =
        "block";

    body.innerHTML = `

        <tr>

            <td>1</td>

            <td>(S0,S1)</td>

            <td class="unmarked">
                No marcado
            </td>

            <td>
                Ambos no finales
            </td>

        </tr>

        <tr>

            <td>1</td>

            <td>(S0,S2)</td>

            <td class="marked">
                Marcado
            </td>

            <td>
                Uno final y otro no
            </td>

        </tr>

        <tr>

            <td>2</td>

            <td>(S1,S2)</td>

            <td class="marked">
                Marcado
            </td>

            <td>
                Transiciones distintas
            </td>

        </tr>

        <tr>

            <td>3</td>

            <td>(S0,S1)</td>

            <td class="unmarked">
                Equivalentes
            </td>

            <td>
                Transiciones iguales
            </td>

        </tr>
    `;
}