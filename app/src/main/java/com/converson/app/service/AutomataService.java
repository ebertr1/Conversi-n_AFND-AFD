package com.converson.app.service;

import org.springframework.stereotype.Service;

import com.converson.app.model.AutomataDTO;

import java.util.*;

@Service
public class AutomataService {

    public AutomataDTO convertirAFNDaAFD(AutomataDTO nfa) {

        AutomataDTO dfa = new AutomataDTO();

        dfa.alfabeto = nfa.alfabeto;
        dfa.nombre = nfa.nombre + "_AFD";

        Map<Set<String>, String> conjuntoAEstado = new HashMap<>();
        Queue<Set<String>> cola = new LinkedList<>();

        Set<String> inicial = new HashSet<>();
        inicial.add(nfa.estadoInicial);

        cola.add(inicial);

        conjuntoAEstado.put(inicial, "S0");

        dfa.estadoInicial = "S0";

        while (!cola.isEmpty()) {

            Set<String> actualConjunto = cola.poll();

            String nombreActual = conjuntoAEstado.get(actualConjunto);

            dfa.estados.add(nombreActual);

            if (actualConjunto.stream()
                    .anyMatch(nfa.estadosFinales::contains)) {

                dfa.estadosFinales.add(nombreActual);
            }

            for (String simbolo : dfa.alfabeto) {

                Set<String> destinoConjunto = new HashSet<>();

                for (String estado : actualConjunto) {

                    if (nfa.transiciones.containsKey(estado)
                            && nfa.transiciones.get(estado).containsKey(simbolo)) {

                        destinoConjunto.addAll(
                                nfa.transiciones.get(estado).get(simbolo)
                        );
                    }
                }

                if (!destinoConjunto.isEmpty()) {

                    if (!conjuntoAEstado.containsKey(destinoConjunto)) {

                        String nuevoEstado =
                                "S" + conjuntoAEstado.size();

                        conjuntoAEstado.put(destinoConjunto, nuevoEstado);

                        cola.add(destinoConjunto);
                    }

                    dfa.transiciones
                            .computeIfAbsent(nombreActual,
                                    k -> new HashMap<>())

                            .put(
                                    simbolo,
                                    Collections.singleton(
                                            conjuntoAEstado.get(destinoConjunto)
                                    )
                            );
                }
            }
        }

        return dfa;
    }

    public AutomataDTO minimizarAFD(AutomataDTO dfa) {

        return dfa;
    }

    public boolean evaluar(AutomataDTO automata, String cadena) {

        String estadoActual = automata.estadoInicial;

        for (char c : cadena.toCharArray()) {

            String simbolo = String.valueOf(c);

            if (automata.transiciones.containsKey(estadoActual)
                    && automata.transiciones.get(estadoActual)
                    .containsKey(simbolo)) {

                estadoActual =
                        automata.transiciones
                                .get(estadoActual)
                                .get(simbolo)
                                .iterator()
                                .next();

            } else {

                return false;
            }
        }

        return automata.estadosFinales.contains(estadoActual);
    }
}