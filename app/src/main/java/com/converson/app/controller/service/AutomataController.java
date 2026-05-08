package com.converson.app.controller.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.converson.app.model.AutomataDTO;
import com.converson.app.service.AutomataService;

import java.util.Map;
@RestController
@RequestMapping("/api/v1/automata")
@CrossOrigin(origins = "*") // Permite conexión con el Frontend
public class AutomataController {
    @Autowired
    private AutomataService service;

    @PostMapping("/procesar")
    public ResponseEntity<?> procesar(@RequestBody AutomataDTO nfa, @RequestParam String cadena) {
        AutomataDTO dfa = service.convertirAFNDaAFD(nfa);
        AutomataDTO minDFA = service.minimizarAFD(dfa);
        
        return ResponseEntity.ok(Map.of(
            "nfa_ok", service.evaluar(nfa, cadena),
            "dfa_min_ok", service.evaluar(minDFA, cadena),
            "modelo_minimizado", minDFA
        ));
    }
}