package com.converson.app.service;

import org.springframework.stereotype.Service;
import com.converson.app.model.AutomataDTO;

import java.util.*;

@Service
public class AutomataService {

    
    // Conversión AFND → AFD (construcción de subconjuntos)
    
    public AutomataDTO convertirAFNDaAFD(AutomataDTO nfa) {

        AutomataDTO dfa = new AutomataDTO();
        dfa.alfabeto = nfa.alfabeto;
        dfa.nombre   = nfa.nombre + "_AFD";

        Map<Set<String>, String> conjuntoAEstado = new LinkedHashMap<>();
        Queue<Set<String>>       cola            = new LinkedList<>();

        Set<String> inicial = new HashSet<>();
        inicial.add(nfa.estadoInicial);

        conjuntoAEstado.put(inicial, "S0");
        cola.add(inicial);
        dfa.estadoInicial = "S0";

        while (!cola.isEmpty()) {

            Set<String> actualConjunto = cola.poll();
            String      nombreActual   = conjuntoAEstado.get(actualConjunto);

            dfa.estados.add(nombreActual);

            if (actualConjunto.stream().anyMatch(nfa.estadosFinales::contains)) {
                dfa.estadosFinales.add(nombreActual);
            }

            for (String simbolo : dfa.alfabeto) {

                Set<String> destinoConjunto = new HashSet<>();

                for (String estado : actualConjunto) {
                    if (nfa.transiciones.containsKey(estado)
                            && nfa.transiciones.get(estado).containsKey(simbolo)) {
                        destinoConjunto.addAll(nfa.transiciones.get(estado).get(simbolo));
                    }
                }

                if (destinoConjunto.isEmpty()) continue;

                if (!conjuntoAEstado.containsKey(destinoConjunto)) {
                    String nuevoEstado = "S" + conjuntoAEstado.size();
                    conjuntoAEstado.put(destinoConjunto, nuevoEstado);
                    cola.add(destinoConjunto);
                }

                dfa.transiciones
                        .computeIfAbsent(nombreActual, k -> new HashMap<>())
                        .put(simbolo, Collections.singleton(conjuntoAEstado.get(destinoConjunto)));
            }
        }

        return dfa;
    }

   
    // 2. Minimización AFD — algoritmo de tabla de pares 
    
    public AutomataDTO minimizarAFD(AutomataDTO dfa) {

        List<String>        estados = new ArrayList<>(dfa.estados);
        int                 n       = estados.size();
        Map<String, Integer> idx    = new HashMap<>();
        for (int i = 0; i < n; i++) idx.put(estados.get(i), i);

        // Tabla de pares marcados
        boolean[][] marcado = new boolean[n][n];

        // ── Paso 1: marcar pares 
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                boolean fi = dfa.estadosFinales.contains(estados.get(i));
                boolean fj = dfa.estadosFinales.contains(estados.get(j));
                if (fi != fj) {
                    marcado[i][j] = true;
                }
            }
        }

        // ── Paso 2: propagar marcas iterativamente ──
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i < n; i++) {
                for (int j = i + 1; j < n; j++) {
                    if (marcado[i][j]) continue;
                    for (String sym : dfa.alfabeto) {
                        String di = getSiguiente(dfa, estados.get(i), sym);
                        String dj = getSiguiente(dfa, estados.get(j), sym);
                        if (di == null || dj == null || di.equals(dj)) continue;
                        int pi = Math.min(idx.get(di), idx.get(dj));
                        int pj = Math.max(idx.get(di), idx.get(dj));
                        if (pi != pj && marcado[pi][pj]) {
                            marcado[i][j] = true;
                            changed = true;
                        }
                    }
                }
            }
        }

        // ── Paso 3: unir estados equivalentes (Union-Find) ──
        int[] uf = new int[n];
        for (int i = 0; i < n; i++) uf[i] = i;

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (!marcado[i][j]) {
                    int ri = find(uf, i), rj = find(uf, j);
                    if (ri != rj) uf[ri] = rj;
                }
            }
        }

        // ── Paso 4: construir el AFD minimizado ──
        Map<Integer, List<String>> grupos = new LinkedHashMap<>();
        for (int i = 0; i < n; i++) {
            grupos.computeIfAbsent(find(uf, i), k -> new ArrayList<>()).add(estados.get(i));
        }

        Map<Integer, String> repToNew = new LinkedHashMap<>();
        int sc = 0;
        for (int r : grupos.keySet()) repToNew.put(r, "M" + sc++);

        AutomataDTO min = new AutomataDTO();
        min.nombre   = dfa.nombre + "_MIN";
        min.alfabeto = dfa.alfabeto;

        for (Map.Entry<Integer, List<String>> entry : grupos.entrySet()) {
            int          rep     = entry.getKey();
            List<String> grupo   = entry.getValue();
            String       newName = repToNew.get(rep);
            String       repEst  = grupo.get(0);

            min.estados.add(newName);

            if (grupo.stream().anyMatch(dfa.estadosFinales::contains)) {
                min.estadosFinales.add(newName);
            }
            if (grupo.contains(dfa.estadoInicial)) {
                min.estadoInicial = newName;
            }

            Map<String, Set<String>> tr = new HashMap<>();
            for (String sym : dfa.alfabeto) {
                String dest = getSiguiente(dfa, repEst, sym);
                if (dest != null) {
                    tr.put(sym, Collections.singleton(repToNew.get(find(uf, idx.get(dest)))));
                }
            }
            if (!tr.isEmpty()) min.transiciones.put(newName, tr);
        }

        return min;
    }

    
    // 3. Evaluación de cadena (aplica a AFND, AFD y AFD min)
   
    public boolean evaluar(AutomataDTO automata, String cadena) {

        // Para AFND usamos simulación por conjunto de estados
        Set<String> actuales = new HashSet<>();
        actuales.add(automata.estadoInicial);

        for (char c : cadena.toCharArray()) {
            String      simbolo = String.valueOf(c);
            Set<String> siguientes = new HashSet<>();

            for (String est : actuales) {
                if (automata.transiciones.containsKey(est)
                        && automata.transiciones.get(est).containsKey(simbolo)) {
                    siguientes.addAll(automata.transiciones.get(est).get(simbolo));
                }
            }

            actuales = siguientes;
            if (actuales.isEmpty()) return false;
        }

        return actuales.stream().anyMatch(automata.estadosFinales::contains);
    }

    // ─────────────────────────────────────────────────────────────
    // Helpers privados
    // ─────────────────────────────────────────────────────────────
    private String getSiguiente(AutomataDTO a, String estado, String simbolo) {
        if (!a.transiciones.containsKey(estado)) return null;
        Set<String> dest = a.transiciones.get(estado).get(simbolo);
        return (dest == null || dest.isEmpty()) ? null : dest.iterator().next();
    }

    private int find(int[] uf, int x) {
        return uf[x] == x ? x : (uf[x] = find(uf, uf[x]));
    }
}