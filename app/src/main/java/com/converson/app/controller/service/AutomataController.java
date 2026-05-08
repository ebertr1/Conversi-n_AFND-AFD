package com.converson.app.controller;   // ← FIX: era .controller.service

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.converson.app.model.AutomataDTO;
import com.converson.app.model.VerificacionRequest;
import com.converson.app.service.AutomataService;

import java.util.*;

@RestController
@RequestMapping("/api/automata")
@CrossOrigin("*")
public class AutomataController {

    @Autowired
    private AutomataService service;

    /**
     * Recibe un AFND + lista de cadenas de prueba.
     * Convierte AFND → AFD → AFD minimizado y evalúa cada cadena
     * en los tres autómatas, devolviendo si hay equivalencia.
     */
    @PostMapping("/verificar-completo")
    public List<Map<String, Object>> verificarEquivalencia(
            @RequestBody VerificacionRequest request) {

        AutomataDTO nfa = request.automata;
        List<String> pruebas = request.pruebas;

        AutomataDTO dfa = service.convertirAFNDaAFD(nfa);
        AutomataDTO min = service.minimizarAFD(dfa);

        List<Map<String, Object>> resultados = new ArrayList<>();

        for (String cadena : pruebas) {

            boolean nfa_ok = service.evaluar(nfa, cadena);
            boolean dfa_ok = service.evaluar(dfa, cadena);
            boolean min_ok = service.evaluar(min, cadena);

            Map<String, Object> r = new LinkedHashMap<>();
            r.put("cadena",     cadena);
            r.put("nfa_ok",     nfa_ok);
            r.put("dfa_ok",     dfa_ok);
            r.put("dfa_min_ok", min_ok);
            r.put("equivalente", nfa_ok == dfa_ok && dfa_ok == min_ok);

            resultados.add(r);
        }

        return resultados;
    }

    /**
     * Endpoint auxiliar: devuelve el AFD y el AFD minimizado
     * a partir de un AFND, sin evaluar cadenas.
     */
    @PostMapping("/convertir")
    public Map<String, Object> convertir(@RequestBody AutomataDTO nfa) {

        AutomataDTO dfa = service.convertirAFNDaAFD(nfa);
        AutomataDTO min = service.minimizarAFD(dfa);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("afnd", nfa);
        resp.put("afd",  dfa);
        resp.put("afd_minimizado", min);

        return resp;
    }
}