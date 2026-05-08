package com.converson.app.service;

import org.springframework.stereotype.Service;

import com.converson.app.model.AutomataDTO;

@Service
public class AutomataService {
    
    // 1. Algoritmo de Subconjuntos (AFND -> AFD)
    public AutomataDTO convertirAFNDaAFD(AutomataDTO afnd) {
        // Implementa la lógica de cerradura-epsilon y creación de nuevos estados
        return new AutomataDTO(); 
    }

    // 2. Minimización (Método de la Tabla)
    public AutomataDTO minimizarAFD(AutomataDTO afd) {
        // Implementa la identificación de estados equivalentes y distinguibles [cite: 20, 21]
        return afd;
    }

    // 3. Verificación de Cadenas
    public boolean evaluar(AutomataDTO automata, String cadena) {
        // Recorre el autómata y verifica si termina en estado final
        return true;
    }
}