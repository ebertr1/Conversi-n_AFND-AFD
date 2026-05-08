package com.converson.app.controller.service;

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

    @PostMapping("/verificar-completo")
    public List<Map<String, Object>> verificarEquivalencia(
            @RequestBody VerificacionRequest request
    ) {

        AutomataDTO nfa = request.automata;

        List<String> pruebas = request.pruebas;

        AutomataDTO dfa =
                service.convertirAFNDaAFD(nfa);

        AutomataDTO min =
                service.minimizarAFD(dfa);

        List<Map<String, Object>> resultados =
                new ArrayList<>();

        for (String cadena : pruebas) {

            Map<String, Object> r =
                    new HashMap<>();

            boolean nfa_ok =
                    service.evaluar(nfa, cadena);

            boolean dfa_ok =
                    service.evaluar(dfa, cadena);

            boolean min_ok =
                    service.evaluar(min, cadena);

            r.put("cadena", cadena);

            r.put("nfa_ok", nfa_ok);

            r.put("dfa_ok", dfa_ok);

            r.put("dfa_min_ok", min_ok);

            resultados.add(r);
        }

        return resultados;
    }
}